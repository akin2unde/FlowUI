# Validation for FlowUI 1.0.8

- Core, React, Angular and React Native packages built successfully.
- React and Angular documentation apps built for production. The React Native example passed type checking.
- All JavaScript adapter tests passed. Core 28, React 24, Angular 4, React Native 6, packaging 4.
- Package tarball entry points passed verification for all four npm packages.
- Blazor static documentation regenerated successfully, and the JavaScript Enter and disabled behavior passed a DOM smoke test. The .NET 10 SDK was unavailable, so run `dotnet build FlowUI.Blazor.slnx` to verify the Blazor compilation.
