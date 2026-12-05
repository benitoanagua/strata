using Microsoft.AspNetCore.StaticFiles;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();

// net8.0 pipeline: RCL static web assets (/_content/StrataDesignSystem.Web/*)
// are served automatically in Development; in Production they need this call.
if (!builder.Environment.IsDevelopment())
{
    builder.WebHost.UseStaticWebAssets();
}

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();

// CSP as recommended in integrations/aspnet/README.md.
// style-src-attr 'unsafe-inline' is included because strata-progress,
// strata-reading-progress, strata-skeleton and similar components bind
// dynamic CSS custom properties via inline style attributes.
app.Use(async (ctx, next) =>
{
    ctx.Response.Headers.Append(
        "Content-Security-Policy",
        "default-src 'self'; " +
        "script-src 'self'; " +
        "style-src 'self' https://fonts.googleapis.com; " +
        "style-src-attr 'unsafe-inline'; " +
        "font-src 'self' https://fonts.gstatic.com; " +
        "img-src 'self' data:;"
    );
    await next();
});

app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.Run();
