using System.Runtime.CompilerServices;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.AI;

namespace Synker.MudMotion.Generative;

public static class AgentStream
{
    // One complete component per line. A token boundary need not be a JSON boundary.
    public static async IAsyncEnumerable<string> GenerateAsync(this GenerativeCatalog catalog,
        IChatClient client, string prompt, IEnumerable<string> series,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        var messages = catalog.CreateMessages(prompt, series);
        var chunks = client.GetStreamingResponseAsync(messages, new ChatOptions { MaxOutputTokens = 4096 }, cancellationToken);
        await foreach (var op in DecodeAsync(chunks, catalog.MaxBytes, cancellationToken))
            yield return op;
    }

    public static ChatMessage[] CreateMessages(this GenerativeCatalog catalog, string prompt, IEnumerable<string> series)
    {
        var instructions = $$"""
            Compose a dashboard. Emit only newline-delimited JSON, one component object per line,
            each matching an item of the components array of this schema: {{catalog.Schema}}
            No wrapper, fences, or commentary. Use unique ids. Bind Values and Labels to the same
            series key from {{JsonSerializer.Serialize(series)}}. Never invent measurements.
            Match the language of the user. Only use actions requested by the user.
            """;
        return [new(ChatRole.System, instructions), new(ChatRole.User, prompt)];
    }

    public static async IAsyncEnumerable<string> DecodeAsync(IAsyncEnumerable<ChatResponseUpdate> chunks,
        int limit, [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        var buffer = new StringBuilder();
        await foreach (var update in chunks.WithCancellation(cancellationToken))
        {
            cancellationToken.ThrowIfCancellationRequested();
            limit -= Encoding.UTF8.GetByteCount(update.Text);
            if (limit < 0) throw new FormatException("Model response too large.");
            foreach (var c in update.Text)
            {
                if (c != '\n') buffer.Append(c);
                else
                {
                    if (buffer.ToString().Trim() is { Length: > 0 } line) yield return Operation(line);
                    buffer.Clear();
                }
            }
        }
        if (buffer.ToString().Trim() is { Length: > 0 } last) yield return Operation(last);
    }

    private static string Operation(string line)
    {
        try
        {
            using var parsed = JsonDocument.Parse(line);
            if (parsed.RootElement.ValueKind != JsonValueKind.Object) throw new FormatException("Expected a JSON object.");
            return parsed.RootElement.TryGetProperty("op", out _) ? line : "{\"op\":\"add\",\"component\":" + line + "}";
        }
        catch (JsonException ex) { throw new FormatException("Incomplete JSON operation.", ex); }
    }

    public static ChatMessage[] ContinueMessages(this GenerativeCatalog catalog, GenerativeDocument document,
        IReadOnlyList<string> prompts, string prompt, IEnumerable<string> series)
    {
        var instruction = $$$"""
            Modify a dashboard. Emit one complete JSON operation per line, no fences. Use existing ids.
            {"op":"update","id":"target","props":{"text":"New title"}}
            {"op":"add","component":{...}} optionally with "parent" set to a container id.
            {"op":"remove","id":"target"} or {"op":"replace","id":"target","component":{...}} with the same id.
            Do not repeat unchanged nodes. Use one series key for Values and Labels, Items for choices.
            Allowed series: {{{JsonSerializer.Serialize(series)}}}. No fabricated data or unrequested actions.
            Schema: {{{catalog.Schema}}}
            """;
        var context = JsonSerializer.Serialize(new { previousRequests = prompts.TakeLast(6),
            document = JsonSerializer.Deserialize<JsonElement>(document.Json), request = prompt });
        return [new(ChatRole.System, instruction), new(ChatRole.User, context)];
    }
}
