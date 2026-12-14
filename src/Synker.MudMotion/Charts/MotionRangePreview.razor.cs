using System.Globalization;
using System.Text;
using Microsoft.AspNetCore.Components;
using MudBlazor;

namespace Synker.MudMotion;

public partial class MotionRangePreview
{
    /// <summary>Visible and accessible name of the time-series preview.</summary>
    [Parameter] public string Label { get; set; } = "Time range";

    /// <summary>Values in time order. Non-finite samples leave gaps in the plot.</summary>
    [Parameter] public double[] Values { get; set; } = [];

    /// <summary>Optional point labels in time order. Missing labels use the one-based point number.</summary>
    [Parameter] public string[] Labels { get; set; } = [];

    /// <summary>MudBlazor theme color of the preview line and range handles.</summary>
    [Parameter] public Color Color { get; set; } = Color.Primary;

    /// <summary>Inclusive, zero-based position of the first selected point.</summary>
    [Parameter] public int Start { get; set; }

    /// <summary>Inclusive, zero-based position of the last selected point. Defaults to the last sample.</summary>
    [Parameter] public int End { get; set; } = int.MaxValue;

    /// <summary>Raised when the first selected position changes. Supports <c>@bind-Start</c>.</summary>
    [Parameter] public EventCallback<int> StartChanged { get; set; }

    /// <summary>Raised when the last selected position changes. Supports <c>@bind-End</c>.</summary>
    [Parameter] public EventCallback<int> EndChanged { get; set; }

    private double[] _samples = [];
    private int _last = -1;
    private int _start;
    private int _end;
    private string _path = string.Empty;

    private string SelectionStyle => $"--chart-accent: var(--mud-palette-{Color.ToString().ToLowerInvariant()}, currentColor); --range-start: {Number(Position(_start))}%; --range-end: {Number(Position(_end))}%";

    protected override void OnParametersSet()
    {
        var values = Values ?? [];
        _last = values.Length - 1;
        _start = Math.Clamp(Start, 0, Math.Max(0, _last));
        _end = Math.Clamp(End, _start, Math.Max(0, _last));
        if (!values.AsSpan().SequenceEqual(_samples))
        {
            _samples = (double[])values.Clone();
            _path = BuildPath();
        }
    }

    private string BuildPath()
    {
        var minimum = double.PositiveInfinity;
        var maximum = double.NegativeInfinity;
        foreach (var value in _samples)
        {
            if (double.IsFinite(value))
            {
                minimum = Math.Min(minimum, value);
                maximum = Math.Max(maximum, value);
            }
        }

        var magnitude = Math.Max(Math.Abs(minimum), Math.Abs(maximum));
        var span = minimum == maximum ? 0 : maximum / magnitude - minimum / magnitude;
        var path = new StringBuilder();
        var continuing = false;
        for (var index = 0; index < _samples.Length; index++)
        {
            var value = _samples[index];
            if (!double.IsFinite(value))
            {
                continuing = false;
                continue;
            }

            var y = span == 0 ? 24 : 44 - (value / magnitude - minimum / magnitude) / span * 40;
            path.Append(continuing ? 'L' : 'M').Append(Number(Position(index))).Append(' ').Append(Number(y));
            if (!continuing)
            {
                // A short round-capped segment also draws a sample between two gaps.
                path.Append("h.001");
            }
            continuing = true;
        }
        return path.ToString();
    }

    private double Position(int index) => _last > 0 ? index * 100d / _last : 50;
    private static string Number(double value) => value.ToString("0.######", CultureInfo.InvariantCulture);

    private string PointLabel(int index) => Labels is not null && index < Labels.Length && !string.IsNullOrWhiteSpace(Labels[index])
        ? Labels[index]
        : (index + 1).ToString(CultureInfo.CurrentCulture);

    private string PointDescription(int index) => double.IsFinite(_samples[index])
        ? $"{PointLabel(index)}, {_samples[index].ToString("G", CultureInfo.CurrentCulture)}"
        : PointLabel(index);

    private async Task SetStartAsync(int value)
    {
        var selected = Math.Clamp(value, 0, _end);
        if (selected != _start)
        {
            _start = selected;
            await StartChanged.InvokeAsync(selected);
        }
    }

    private async Task SetEndAsync(int value)
    {
        var selected = Math.Clamp(value, _start, _last);
        if (selected != _end)
        {
            _end = selected;
            await EndChanged.InvokeAsync(selected);
        }
    }
}
