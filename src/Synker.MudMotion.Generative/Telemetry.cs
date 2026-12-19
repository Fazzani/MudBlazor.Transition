using System.Diagnostics;
using System.Diagnostics.Metrics;

namespace Synker.MudMotion.Generative;

public static class GenerativeTelemetry
{
    public const string Name = "Synker.MudMotion.Generative";
    public static readonly ActivitySource Source = new(Name);
    private static readonly Meter Meter = new(Name);
    internal static readonly Counter<long> Frames = Meter.CreateCounter<long>("mudmotion.stream.frames");
    internal static readonly Histogram<double> First = Meter.CreateHistogram<double>("mudmotion.stream.first", "ms");
    internal static readonly Histogram<double> Duration = Meter.CreateHistogram<double>("mudmotion.stream.duration", "ms");
}
