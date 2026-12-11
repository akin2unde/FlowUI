using FlowUI.Blazor.Styling;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;

namespace FlowUI.Blazor.Forms;

public partial class FlowChips : IAsyncDisposable
{
    [Inject] private IJSRuntime JS { get; set; } = default!;

    [Parameter] public string[] Value { get; set; } = [];
    [Parameter] public EventCallback<string[]> ValueChanged { get; set; }
    [Parameter] public string? Label { get; set; }
    [Parameter] public string? Placeholder { get; set; }
    [Parameter] public string? Name { get; set; }
    [Parameter] public bool Disabled { get; set; }
    [Parameter] public bool ReadOnly { get; set; }
    [Parameter] public string? FontSize { get; set; }
    [Parameter] public string? ChipBackgroundColor { get; set; }
    [Parameter] public string? ChipTextColor { get; set; }
    [Parameter] public string? ChipCloseIconColor { get; set; }
    [Parameter] public string? ChipBorderColor { get; set; }
    [Parameter] public string? ChipCloseBackgroundColor { get; set; }
    [Parameter] public string? ChipBorderRadius { get; set; }
    [Parameter] public string? ChipGap { get; set; }
    [Parameter] public EventCallback<string> OnInput { get; set; }
    [Parameter] public EventCallback<FocusEventArgs> OnFocus { get; set; }
    [Parameter] public EventCallback<FocusEventArgs> OnBlur { get; set; }
    [Parameter] public EventCallback<KeyboardEventArgs> OnKeyDown { get; set; }

    private readonly string generatedId = $"fui-chips-{Guid.NewGuid():N}";
    private string InputId => Id ?? generatedId;
    private ElementReference input;
    private IJSObjectReference? module;
    private DotNetObjectReference<FlowChips>? receiver;

    protected override FlowStyleBuilder BuildStyle() => base.BuildStyle()
        .Add("font-size", FontSize)
        .Add("--fui-chip-font", FontSize)
        .Add("--fui-chip-bg", ChipBackgroundColor)
        .Add("--fui-chip-text", ChipTextColor)
        .Add("--fui-chip-close", ChipCloseIconColor)
        .Add("--fui-chip-border", ChipBorderColor)
        .Add("--fui-chip-close-bg", ChipCloseBackgroundColor)
        .Add("--fui-chip-radius", ChipBorderRadius)
        .Add("--fui-chip-gap", ChipGap);

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (!firstRender) return;
        module = await JS.InvokeAsync<IJSObjectReference>("import", "./_content/FlowUI.Blazor/flowui.js");
        receiver = DotNetObjectReference.Create(this);
        await module.InvokeVoidAsync("connectChips", input, receiver);
    }

    private Task InputAsync(ChangeEventArgs args) => OnInput.InvokeAsync(args.Value?.ToString() ?? "");

    [JSInvokable]
    public async Task CommitChipAsync(string draft)
    {
        var chip = draft.Trim();
        if (Disabled || ReadOnly || chip.Length == 0 || Value.Contains(chip)) return;
        await ValueChanged.InvokeAsync([.. Value, chip]);
    }

    private async Task RemoveAsync(int index)
    {
        if (Disabled || ReadOnly) return;
        await ValueChanged.InvokeAsync(Value.Where((_, i) => i != index).ToArray());
    }

    public async ValueTask DisposeAsync()
    {
        try
        {
            if (module is not null)
            {
                await module.InvokeVoidAsync("disconnectChips", input);
                await module.DisposeAsync();
            }
        }
        catch (JSDisconnectedException) { }
        finally
        {
            receiver?.Dispose();
        }
    }
}
