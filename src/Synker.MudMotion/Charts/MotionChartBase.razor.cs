using System.Globalization;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;
using MudBlazor;

namespace Synker.MudMotion;

/// <summary>Shared data and presentation parameters for a single series.</summary>
public abstract partial class MotionChartBase : IAsyncDisposable
{
    /// <summary>Accessible name of the series, followed by its category labels and values.</summary>
    [Parameter] public string Label { get; set; } = string.Empty;

    /// <summary>Ordered observations. Non-finite values and negative donut weights are treated as zero.</summary>
    [Parameter] public double[] Values { get; set; } = [];

    /// <summary>Category names in value order. Missing names fall back to one-based positions.</summary>
    [Parameter] public string[] Labels { get; set; } = [];

    /// <summary>MudBlazor theme color of the series or first donut segment.</summary>
    [Parameter] public Color Color { get; set; } = Color.Primary;

    internal abstract string Kind { get; }
    private protected ElementReference ChartElement { get; set; }

    [Inject] private IJSRuntime JS { get; set; } = default!;
    private readonly ChartNumbers _numbers = new();

    /// <inheritdoc />
    protected override Task OnAfterRenderAsync(bool firstRender) =>
        firstRender ? _numbers.ConnectAsync(JS, ChartElement) : Task.CompletedTask;

    ValueTask IAsyncDisposable.DisposeAsync() => _numbers.DisposeAsync();

    private readonly string _gradientId = $"mt-area-{Guid.NewGuid():N}";

    private static string Number(double value) => value.ToString("0.####", CultureInfo.InvariantCulture);

    private string Name(int index) => index < Labels.Length && !string.IsNullOrWhiteSpace(Labels[index])
        ? Labels[index] : (index + 1).ToString(CultureInfo.CurrentCulture);

    private double Observation(double value) => !double.IsFinite(value) || (Kind == "donut" && value < 0) ? 0 : value;

    private static readonly Color[] Palette = [Color.Primary, Color.Secondary, Color.Success, Color.Warning, Color.Info, Color.Error];

    private static string Shade(Color color) => $"var(--mud-palette-{color.ToString().ToLowerInvariant()}, currentColor)";
}