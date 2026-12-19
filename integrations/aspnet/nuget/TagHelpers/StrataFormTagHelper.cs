using System.Globalization;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.AspNetCore.Razor.TagHelpers;

namespace StrataDesignSystem.Web.TagHelpers;

/// <summary>
/// Binds STRATA form controls to a view model via <c>asp-for</c> (STR-REQ-13).
///
/// For every targeted <c>strata-*</c> element the helper derives, server-side:
/// <list type="bullet">
///   <item><c>name</c> — the model expression name (also the ModelState key);</item>
///   <item><c>label</c> — <see cref="ModelMetadata.DisplayName"/> or a
///   humanized property name, only when the author did not set one;</item>
///   <item><c>required</c> — from <see cref="ModelMetadata.IsRequired"/>;</item>
///   <item><c>value</c> / <c>checked</c> — the current model value
///   (text-like controls get <c>value</c>; checkbox/switch get
///   <c>checked</c>; file upload gets neither);</item>
///   <item><c>error</c> + <c>error-message</c> — the first ModelState error.
///   Both attributes are omitted entirely when the field is valid: Lit treats
///   any present boolean attribute as true, so <c>error="False"</c> would be a
///   bug (same contract as MamayaWiki's ModelStateErrors helper).</item>
/// </list>
///
/// The helper only runs when <c>asp-for</c> is present; plain markup keeps
/// working untouched. Register with
/// <c>@addTagHelper *, StrataDesignSystem.Web</c> in <c>_ViewImports.cshtml</c>.
/// </summary>
[HtmlTargetElement("strata-text-field", Attributes = "asp-for")]
[HtmlTargetElement("strata-textarea", Attributes = "asp-for")]
[HtmlTargetElement("strata-select", Attributes = "asp-for")]
[HtmlTargetElement("strata-number-field", Attributes = "asp-for")]
[HtmlTargetElement("strata-date-field", Attributes = "asp-for")]
[HtmlTargetElement("strata-search-field", Attributes = "asp-for")]
[HtmlTargetElement("strata-slider", Attributes = "asp-for")]
[HtmlTargetElement("strata-radio-group", Attributes = "asp-for")]
[HtmlTargetElement("strata-checkbox", Attributes = "asp-for")]
[HtmlTargetElement("strata-switch", Attributes = "asp-for")]
[HtmlTargetElement("strata-file-upload", Attributes = "asp-for")]
public class StrataFormTagHelper : TagHelper
{
    private static readonly HashSet<string> BooleanTags = new(StringComparer.Ordinal)
    {
        "strata-checkbox",
        "strata-switch",
    };

    private static readonly HashSet<string> ValuelessTags = new(StringComparer.Ordinal)
    {
        "strata-file-upload",
    };

    /// <summary>
    /// Injected by the Razor engine (same mechanism as the built-in
    /// InputTagHelper): gives access to <see cref="ModelStateDictionary"/>.
    /// </summary>
    [HtmlAttributeNotBound]
    [ViewContext]
    public ViewContext? ViewContext { get; set; }

    /// <summary>The model expression bound via <c>asp-for</c>.</summary>
    [HtmlAttributeName("asp-for")]
    public ModelExpression? For { get; set; }

    public override void Process(TagHelperContext context, TagHelperOutput output)
    {
        var expression = For;
        if (expression == null)
        {
            return;
        }

        var name = !string.IsNullOrEmpty(expression.Name)
            ? expression.Name
            : expression.Metadata?.PropertyName;

        if (!string.IsNullOrEmpty(name) && !output.Attributes.ContainsName("name"))
        {
            output.Attributes.SetAttribute("name", name);
        }

        var metadata = expression.Metadata;
        if (metadata != null)
        {
            if (!output.Attributes.ContainsName("label"))
            {
                var label = metadata.DisplayName
                    ?? Humanize(metadata.PropertyName ?? name);
                if (!string.IsNullOrWhiteSpace(label))
                {
                    output.Attributes.SetAttribute("label", label);
                }
            }

            if (metadata.IsRequired && !output.Attributes.ContainsName("required"))
            {
                output.Attributes.SetAttribute("required", string.Empty);
            }
        }

        var tagName = output.TagName ?? string.Empty;
        if (!output.Attributes.ContainsName("value")
            && !BooleanTags.Contains(tagName)
            && !ValuelessTags.Contains(tagName)
            && expression.Model != null)
        {
            var value = FormatValue(expression.Model);
            if (value != null)
            {
                output.Attributes.SetAttribute("value", value);
            }
        }

        if (BooleanTags.Contains(tagName)
            && expression.Model is true
            && !output.Attributes.ContainsName("checked"))
        {
            output.Attributes.SetAttribute("checked", string.Empty);
        }

        // ModelState errors: attributes are omitted entirely when the field is
        // valid (Lit boolean-attribute semantics — see class docs).
        var modelState = ViewContext?.ModelState;
        if (!string.IsNullOrEmpty(name)
            && modelState != null
            && modelState.TryGetValue(name, out var entry)
            && entry != null)
        {
            var message = entry.Errors
                .Select(e => e.ErrorMessage)
                .FirstOrDefault(m => !string.IsNullOrWhiteSpace(m));
            if (message != null)
            {
                output.Attributes.SetAttribute("error", "true");
                output.Attributes.SetAttribute("error-message", message);
            }
        }
    }

    private static string? FormatValue(object? model)
    {
        return model switch
        {
            null => null,
            DateTime dt => dt.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            DateTimeOffset dto => dto.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            IFormattable formattable => formattable.ToString(null, CultureInfo.InvariantCulture),
            _ => model.ToString(),
        };
    }

    private static string? Humanize(string? name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            return null;
        }
        // Insert spaces at PascalCase boundaries and trim separators.
        var chars = name.Trim().ToCharArray();
        var builder = new System.Text.StringBuilder(chars.Length + 8);
        for (var i = 0; i < chars.Length; i++)
        {
            if (i > 0 && char.IsUpper(chars[i]) && !char.IsUpper(chars[i - 1]))
            {
                builder.Append(' ');
            }
            builder.Append(chars[i]);
        }
        return builder.ToString();
    }
}
