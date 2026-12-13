namespace MudBlazor.Transitions;

/// <summary>How <see cref="MotionPresence"/> content enters and leaves.</summary>
public enum MotionPresenceTransition
{
    /// <summary>The content fades in and out.</summary>
    Fade,

    /// <summary>The content fades and moves vertically by <c>--mt-shift</c>.</summary>
    Slide,

    /// <summary>The content fades and scales slightly.</summary>
    Scale,

    /// <summary>The content fades while its height opens or closes, so the content below follows.</summary>
    Collapse,
}
