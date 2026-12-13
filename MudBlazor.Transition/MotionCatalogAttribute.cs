namespace MudBlazor.Transitions;

/// <summary>Describes a component for the machine-readable catalog (<c>components.json</c> and <c>llms.txt</c>).</summary>
/// <param name="need">The need the component answers, phrased the way a developer would search for it.</param>
/// <param name="trigger">The gesture, value change or state transition that starts its motion.</param>
[AttributeUsage(AttributeTargets.Class, Inherited = false)]
public sealed class MotionCatalogAttribute(string need, string trigger) : Attribute
{
    /// <summary>The need the component answers.</summary>
    public string Need { get; } = need;

    /// <summary>The gesture, value change or state transition that starts its motion.</summary>
    public string Trigger { get; } = trigger;

    /// <summary>Catalog group: <c>actions</c>, <c>gestures</c>, <c>controls</c>, <c>surfaces</c> or <c>foundation</c>.</summary>
    public string Section { get; set; } = "foundation";
}
