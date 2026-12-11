using System.Globalization;

namespace MudBlazor.Transitions;

/// <summary>Chooses the language for the built-in motion component text.</summary>
public static class MotionLanguage
{
    /// <summary>Whether the current UI culture is French.</summary>
    public static bool IsFrench => CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "fr";

    /// <summary>Returns the French text for French UI cultures and the English text otherwise.</summary>
    public static string T(string english, string french) => IsFrench ? french : english;
}
