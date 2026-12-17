using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;
using FlowUI.Blazor.Styling;

namespace FlowUI.Blazor.Forms;

public partial class FlowSwitch : FlowFieldBase<bool>
{

    [Parameter] public FlowColor Color { get; set; } = FlowColor.Primary;
    [Parameter] public bool ShowIcon { get; set; } = true;
    [Parameter] public string OnIcon { get; set; } = "✓";
    [Parameter] public string OffIcon { get; set; } = "×";
    private Task ChangeAsync(ChangeEventArgs args) => SetValueAsync(args.Value is true);
    private string CheckedState => Value.ToString().ToLowerInvariant();

}
