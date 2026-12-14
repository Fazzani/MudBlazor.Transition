using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace Synker.MudMotion;

/// <summary>Plots an ordered series with a line and point markers.</summary>
[MotionCatalog("Trace a trend across successive observations.", "The line draws on entry and follows value changes.", Section = "charts")]
public sealed class MotionLineChart : MotionChartBase
{
    internal override string Kind => "line";
}

/// <summary>Fills the space between the series and its zero baseline.</summary>
[MotionCatalog("Show how a quantity varies relative to zero.", "The area fills on entry and follows value changes.", Section = "charts")]
public sealed class MotionAreaChart : MotionChartBase
{
    internal override string Kind => "area";
}

/// <summary>Compares categories with columns anchored at zero.</summary>
[MotionCatalog("Compare values across categories.", "Columns rise in sequence and resize when values change.", Section = "charts")]
public sealed class MotionBarChart : MotionChartBase
{
    internal override string Kind => "bar";
}

/// <summary>Displays each positive value as a share of the total.</summary>
[MotionCatalog("Compare category shares of a total.", "Segments sweep around the ring and resize when weights change.", Section = "charts")]
public sealed class MotionDonutChart : MotionChartBase, IAsyncDisposable
{
    internal override string Kind => "donut";

    [Inject] private IJSRuntime JS { get; set; } = default!;
    private readonly ChartNumbers _numbers = new();

    protected override Task OnAfterRenderAsync(bool firstRender) =>
        firstRender ? _numbers.ConnectAsync(JS, ChartElement) : Task.CompletedTask;

    ValueTask IAsyncDisposable.DisposeAsync() => _numbers.DisposeAsync();
}
