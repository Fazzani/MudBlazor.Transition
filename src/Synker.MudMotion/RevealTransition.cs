namespace Synker.MudMotion;

/// <summary>Visual treatment for content entering the viewport.</summary>
public enum RevealTransition
{
    /// <summary>Fades in.</summary>
    Fade,

    /// <summary>Fades in while moving up into place.</summary>
    SlideUp,

    /// <summary>Fades in while moving left into place.</summary>
    SlideLeft,

    /// <summary>Fades in while growing to full size.</summary>
    Scale,

    /// <summary>Fades in while coming into focus.</summary>
    BlurIn
}
