using System.Net.ServerSentEvents;
using System.Runtime.CompilerServices;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace Synker.MudMotion.Generative;

public sealed partial class GenerativeCatalog
{
    public const string CatalogId = "github.com/Fazzani/Synker.MudMotion:generative-v1";
    public const string BasicCatalogId = "https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json";

    public static IEnumerable<string> ToA2UI(GenerativeDocument document)
    {
        var surfaceId = document.Id;
        yield return JsonSerializer.Serialize(new
        {
            version = "v0.9", createSurface = new { surfaceId, catalogId = CatalogId }
        });
        var components = new List<Widget>();
        static List<string> References(List<Node> nodes) => nodes.Select(n => "item." + n.Id).ToList();
        void Append(Node node)
        {
            components.Add(new("item." + node.Id, node.Type, node.Children == null ? null : References(node.Children),
                node.Props, node.Data, node.Action == null ? null : JsonSerializer.SerializeToElement(node.Action)));
            foreach (var child in node.Children ?? []) Append(child);
        }
        components.Add(new("root", "Column", References(document.Source.Components)));
        foreach (var node in document.Source.Components) Append(node);
        yield return JsonSerializer.Serialize(new { version = "v0.9", updateComponents = new { surfaceId, components } },
            document.Catalog.json);
    }

    public GenerativeDocument FromA2UI(string create, string update, IReadOnlyDictionary<string, Series> data)
    {
        var surface = new Surface(this, data);
        surface.Accept(create);
        return surface.Accept(update) ?? throw new FormatException("Missing A2UI components.");
    }

    private record Message(string Version, Create? CreateSurface = null, Update? UpdateComponents = null,
        ModelChange? UpdateDataModel = null, Delete? DeleteSurface = null);
    private record Create(string SurfaceId, string CatalogId, bool SendDataModel = false);
    private record Delete(string SurfaceId);
    private record ModelChange(string SurfaceId, string Path = "/", JsonElement Value = default);
    private record Update(string SurfaceId, List<Widget> Components);
    private record Widget(string Id, string Component, List<string>? Children = null,
        Dictionary<string, JsonElement>? Props = null, Dictionary<string, string>? Data = null,
        JsonElement? Action = null, string? Child = null, JsonElement? Text = null, string? Variant = null);

    // One session per surface and user. Agent data never overwrites trusted host series.
    public sealed class Surface(GenerativeCatalog catalog, IReadOnlyDictionary<string, Series> data)
    {
        private Create? definition;
        private Update? tree;
        private JsonObject model = new();
        public GenerativeDocument? Current { get; private set; }

        public GenerativeDocument? Accept(string message)
        {
            var m = catalog.Read<Message>(message);
            if (m.Version != "v0.9" || new object?[] { m.CreateSurface, m.UpdateComponents,
                m.UpdateDataModel, m.DeleteSurface }.Count(x => x != null) != 1)
                throw new FormatException("Expected one A2UI v0.9 message.");
            if (m.CreateSurface is { } create)
            {
                if (definition != null || create.CatalogId is not (CatalogId or BasicCatalogId) || create.SendDataModel)
                    throw new FormatException("Unsupported or duplicate surface.");
                Identifier(create.SurfaceId);
                definition = create;
                return null;
            }
            var id = m.UpdateComponents?.SurfaceId ?? m.UpdateDataModel?.SurfaceId ?? m.DeleteSurface?.SurfaceId;
            if (definition == null || definition.SurfaceId != id) throw new FormatException("Unknown surface.");
            if (m.DeleteSurface != null)
            {
                definition = null;
                tree = null;
                model = new();
                return Current = null;
            }
            var next = m.UpdateComponents ?? tree;
            var state = m.UpdateDataModel is { } change ? WriteModel(change) : model;
            var result = next == null ? null : Build(next, state, definition.CatalogId == BasicCatalogId);
            tree = next;
            model = state;
            return Current = result;
        }

        private static string[] Path(string path)
        {
            if (!path.StartsWith('/') || path.Length > 512) throw new FormatException("Invalid binding path.");
            var keys = path[1..].Split('/').Select(Identifier).ToArray();
            if (keys.Length > 8) throw new FormatException("Binding is too deep.");
            return keys;
        }

        private JsonObject WriteModel(ModelChange change)
        {
            var value = change.Value.ValueKind == JsonValueKind.Undefined ? null : JsonNode.Parse(change.Value.GetRawText());
            var result = (JsonObject)model.DeepClone();
            if (change.Path == "/")
                result = value == null ? new() : value as JsonObject ?? throw new FormatException("Expected object model.");
            else
            {
                var keys = Path(change.Path);
                var parent = result;
                foreach (var key in keys[..^1])
                {
                    parent[key] ??= new JsonObject();
                    parent = parent[key] as JsonObject ?? throw new FormatException("Expected object path.");
                }
                if (change.Value.ValueKind == JsonValueKind.Undefined) parent.Remove(keys[^1]);
                else parent[keys[^1]] = value;
            }
            if (JsonSerializer.SerializeToUtf8Bytes(result).Length > catalog.MaxBytes)
                throw new FormatException("Surface data too large.");
            return result;
        }

        private GenerativeDocument Build(Update update, JsonObject state, bool basic)
        {
            Dictionary<string, Widget> byId = [];
            if (update.Components.Count > catalog.MaxComponents + 1) throw new FormatException("Too many widgets.");
            foreach (var widget in update.Components)
                if (widget == null || !byId.TryAdd(widget.Id, widget)) throw new FormatException("Duplicate widget.");
            Widget Take(string id) => id != null && byId.Remove(id, out var item)
                ? item : throw new FormatException("Missing, repeated or cyclic reference.");

            string Text(JsonElement text)
            {
                if (text.ValueKind == JsonValueKind.String) return text.GetString()!;
                if (text.ValueKind != JsonValueKind.Object || !text.TryGetProperty("path", out var path) ||
                    path.ValueKind != JsonValueKind.String) throw new FormatException("Invalid text binding.");
                JsonNode? cursor = state;
                foreach (var key in Path(path.GetString()!)) cursor = (cursor as JsonObject)?[key];
                return cursor is JsonValue v && v.TryGetValue<string>(out var s) ? s : "…";
            }

            Node ConvertWidget(string key, int depth)
            {
                if (depth > catalog.MaxDepth) throw new FormatException("Too many levels.");
                var w = Take(key);
                var children = w.Children?.Select(child => ConvertWidget(child, depth + 1)).ToList();
                if (!basic)
                {
                    if (!key.StartsWith("item.", StringComparison.Ordinal) || w.Props == null ||
                        w.Action is { ValueKind: not JsonValueKind.String })
                        throw new FormatException("Invalid MudMotion widget.");
                    return new(key[5..], w.Component, w.Props, w.Data,
                        w.Action?.GetString(), children);
                }
                switch (w.Component)
                {
                    case "Column" when children != null: return new(key, "MudStack", [], Children: children);
                    case "Row" when children != null: return new(key, "MudRow", [], Children: children);
                    case "Card" when w.Child != null && children == null:
                        return new(key, "MudCard", [], Children: [ConvertWidget(w.Child, depth + 1)]);
                    case "Text" when children == null:
                        return new(key, w.Variant is "h1" or "h2" or "h3" ? "Heading" : "Markdown",
                            new() { ["text"] = JsonSerializer.SerializeToElement(Text(w.Text ?? default)) });
                    case "Button" when w.Child != null && children == null && w.Action is { ValueKind: JsonValueKind.Object } action &&
                        action.TryGetProperty("event", out var evt) && evt.ValueKind == JsonValueKind.Object &&
                        evt.TryGetProperty("name", out var name) && name.ValueKind == JsonValueKind.String:
                        var label = Take(w.Child);
                        if (label.Component != "Text") throw new FormatException("Expected a text button.");
                        return new(key, "ActionButton", new() { ["text"] = JsonSerializer.SerializeToElement(Text(label.Text ?? default)) },
                            Action: name.GetString());
                    default: throw new FormatException("Unsupported basic widget.");
                }
            }

            List<Node> nodes;
            if (basic) nodes = [ConvertWidget("root", 1)];
            else
            {
                if (Take("root") is not { Component: "Column", Children: { } refs })
                    throw new FormatException("Invalid root.");
                nodes = refs.Select(key => ConvertWidget(key, 1)).ToList();
            }
            if (byId.Count != 0) throw new FormatException("Disconnected widget.");
            return catalog.Validate(new("1.0", update.SurfaceId, nodes), data);
        }
    }

    public GenerativeDocument ApplyAgUI(GenerativeDocument current, string message, IReadOnlyDictionary<string, Series> data)
    {
        var envelope = Read<AgEvent>(message);
        if (envelope.Type != "CUSTOM" || envelope.Name != "mudmotion.operation")
            throw new FormatException("Unsupported AG-UI event.");
        return Apply(current, envelope.Value.GetRawText(), data);
    }

    private record AgEvent(string Type, string Name, JsonElement Value, long? Timestamp = null, JsonElement? RawEvent = null);

    public async IAsyncEnumerable<GenerativeDocument> ReadAgUIAsync(Stream stream, GenerativeDocument current,
        IReadOnlyDictionary<string, Series> data, [EnumeratorCancellation] CancellationToken token = default)
    {
        string? run = null, thread = null;
        await foreach (var item in SseParser.Create(stream).EnumerateAsync(token))
        {
            var evt = ReadObject(item.Data);
            var kind = evt["type"]?.ToString();
            if (kind == "RUN_ERROR") throw new FormatException("Agent run failed.");
            if (kind == "RUN_STARTED" && run == null)
            {
                run = evt["runId"]?.ToString() ?? throw new FormatException("Missing run id.");
                thread = evt["threadId"]?.ToString() ?? throw new FormatException("Missing thread id.");
                continue;
            }
            if (run == null || kind == "RUN_STARTED") throw new FormatException("Invalid run lifecycle.");
            if (kind == "RUN_FINISHED")
            {
                if (run != evt["runId"]?.ToString() || thread != evt["threadId"]?.ToString())
                    throw new FormatException("Mismatched run.");
                yield break;
            }
            if (kind == "CUSTOM" && evt["name"]?.ToString() == "mudmotion.operation")
                yield return current = ApplyAgUI(current, item.Data, data);
            if (kind == "STATE_SNAPSHOT" && evt["snapshot"] is JsonObject snapshot && snapshot["document"] is JsonObject doc)
                yield return current = Parse(doc.ToJsonString(), data);
        }
        throw new FormatException("Incomplete run.");
    }

    private JsonObject ReadObject(string input)
    {
        var value = Read<Dictionary<string, JsonElement>>(input);
        return JsonSerializer.SerializeToNode(value, json)!.AsObject();
    }
}
