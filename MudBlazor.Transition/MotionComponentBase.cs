using Microsoft.AspNetCore.Components;

namespace MudBlazor.Transitions;

/// <summary>Shares the <see cref="Effects"/> switch and the enclosing <see cref="MotionScope"/> between motion components.</summary>
public abstract class MotionComponentBase : ComponentBase
{
    /// <summary>Plays the component's motion. An enclosing <see cref="MotionScope"/> with effects off overrides <c>true</c>.</summary>
    [Parameter]
    public bool Effects { get; set; } = true;

    [CascadingParameter]
    private MotionScope? Scope { get; set; }

    /// <summary>Whether both the component and its enclosing scopes allow motion.</summary>
    protected bool EffectsEnabled => Effects && MotionScope.Allows(Scope);
}
