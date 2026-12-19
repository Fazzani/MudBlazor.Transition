using System.ComponentModel;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ModelContextProtocol.Server;
using Synker.MudMotion.Generative;

var builder = Host.CreateApplicationBuilder(args);
builder.Logging.AddConsole(options => options.LogToStandardErrorThreshold = LogLevel.Trace);
builder.Services.AddMudMotionGenerative(options => options
    .AddMudMotionCharts().AddMudBlazorComponents().AddControls().AddLayouts());
builder.Services.AddMcpServer().WithStdioServerTransport().WithTools<UiTools>();
await builder.Build().RunAsync();

[McpServerToolType]
public sealed class UiTools(GenerativeCatalog catalog)
{
    private static Dictionary<string, Series> Sample(string[] series)
    {
        if (series.Length > 64 || series.Any(s => string.IsNullOrEmpty(s) || s.Length > 64))
            throw new ArgumentException("Expected up to 64 series names.");
        return series.Distinct().ToDictionary(key => key, _ => new Series([1], ["Sample"]));
    }

    [McpServerTool, Description("Get the JSON Schema of the read-only MudMotion UI catalog.")]
    public string GetUiSchema() => catalog.Schema;

    [McpServerTool, Description("Validate a document using the supplied sample series names. No actions are run.")]
    public string ValidateUi(string document, string[] series) => catalog.Parse(document, Sample(series)).Json;

    [McpServerTool, Description("Apply one add, update, replace or remove operation and return the validated document.")]
    public string ApplyUiOperation(string document, string operation, string[] series)
    {
        var data = Sample(series);
        return catalog.Apply(catalog.Parse(document, data), operation, data).Json;
    }

    [McpServerTool, Description("Export a validated document to two A2UI v0.9 messages using the MudMotion catalog.")]
    public string[] ExportA2Ui(string document, string[] series) =>
        GenerativeCatalog.ToA2UI(catalog.Parse(document, Sample(series))).ToArray();

    [McpServerTool, Description("Read an A2UI v0.9 surface and return its last validated document.")]
    public string ImportA2Ui(string[] messages, string[] series)
    {
        if (messages.Length > 64) throw new ArgumentException("Too many messages.");
        var surface = new GenerativeCatalog.Surface(catalog, Sample(series));
        foreach (var message in messages) surface.Accept(message);
        return surface.Current?.Json ?? throw new FormatException("No active surface.");
    }
}
