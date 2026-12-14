using Microsoft.AspNetCore.DataProtection;
using MudBlazor.Services;
using Synker.MudMotion.Playground;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseStaticWebAssets();
builder.Services.AddDataProtection().UseEphemeralDataProtectionProvider();
builder.Services.AddRazorComponents().AddInteractiveServerComponents();
builder.Services.AddMudServices();

var app = builder.Build();
app.UseRequestLocalization(options =>
{
    options
        .SetDefaultCulture("en")
        .AddSupportedCultures("en", "fr")
        .AddSupportedUICultures("en", "fr");
    options.RequestCultureProviders =
    [
        new Microsoft.AspNetCore.Localization.CookieRequestCultureProvider(),
    ];
});
app.UseAntiforgery();
app.MapStaticAssets();

// Machine-readable catalog for AI agents, built from the components and their XML documentation.
var catalog = new Lazy<ComponentCatalog.Catalog>(ComponentCatalog.Build);
IResult CatalogText(Func<ComponentCatalog.Catalog, string> render, string contentType)
{
    try
    {
        return Results.Text(render(catalog.Value), contentType);
    }
    catch (InvalidOperationException ex)
    {
        return Results.Problem(ex.Message, statusCode: 500);
    }
}
app.MapGet("/components.json", () =>
    CatalogText(ComponentCatalog.ToJson, "application/json; charset=utf-8")
);
app.MapGet("/llms.txt", () =>
    CatalogText(ComponentCatalog.ToLlmsText, "text/plain; charset=utf-8")
);
app.MapRazorComponents<App>().AddInteractiveServerRenderMode();
app.Run();
