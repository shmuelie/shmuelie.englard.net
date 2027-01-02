/**
 * @typedef {import('../gulp/renderProjects.mts').ProjectSection} ProjectSection
 */

/**
 * Public projects I work on, grouped by category.
 * @type {ProjectSection[]}
 */
export const projectSections = [
    {
        id: "windows-apps",
        title: "Windows Apps & Tools",
        description: "Native Windows applications, utilities, and system-tray companions.",
        projects: [
            {
                "@type": "SoftwareSourceCode",
                name: "Terminal Multiplexer for Windows",
                description: "A tmux-inspired terminal multiplexer for Windows",
                url: "https://shmuelie.github.io/windows-tmux/",
                image: "https://shmuelie.github.io/windows-tmux/assets/og-image.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "Modern Meeter",
                description: "A modern Fluent Design WinUI 3 UI for VoiceMeeter — mixer, VBAN, MIDI, and a PowerToys Command Palette extension.",
                url: "https://shmuelie.github.io/modern-meeter/",
                image: "https://shmuelie.github.io/modern-meeter/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "DevTunnel UI",
                description: "Native WinUI 3 dashboard and system tray companion for Microsoft Dev Tunnels, built directly on the official .NET SDK with Native AOT and zero telemetry.",
                url: "https://shmuelie.github.io/dev-tunnel-ui/",
                image: "https://shmuelie.github.io/dev-tunnel-ui/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "WinGet Local Redirector",
                description: "Localhost Native AOT WinGet REST Source (1.28.0) for Azure Pipelines build artifacts, Azure Artifacts feeds, and GitHub Releases using local Windows credentials.",
                url: "https://shmuelie.github.io/winget-local-redirector/",
                image: "https://shmuelie.github.io/winget-local-redirector/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "HA Windows",
                description: "Native WinUI 3 Home Assistant companion app for Windows with 24 device sensors, real-time WebSocket push notifications, location tracking, and system tray integration.",
                url: "https://shmuelie.github.io/windows-ha-app/",
                image: "https://shmuelie.github.io/windows-ha-app/images/social-preview.png"
            }
        ]
    },
    {
        id: "dotnet",
        title: ".NET Libraries & Tooling",
        description: "Reusable .NET libraries, MSBuild tasks, and WinRT/COM infrastructure.",
        projects: [
            {
                "@type": "SoftwareSourceCode",
                name: "Shmuelie.Dsc",
                description: "Portable, trim-safe, NativeAOT-compatible .NET 10 & .NET 11 libraries and dual-transport CLI + JSON-RPC 2.0 tooling for Microsoft Desired State Configuration (DSC) v3.",
                url: "https://shmuelie.github.io/Shmuelie.Dsc/",
                image: "https://shmuelie.github.io/Shmuelie.Dsc/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "Shmuelie.MSBuild",
                description: "Reusable MSBuild tasks and SDKs for archive compression and extraction, NuGet package publishing, and multi-app MSIX packaging.",
                url: "https://shmuelie.github.io/Shmuelie.MSBuild/",
                image: "https://shmuelie.github.io/Shmuelie.MSBuild/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "Shmuelie.Zio",
                description: "Trim-safe, NativeAOT-compatible .NET 10 extensions, custom IFileSystem implementations, and FileSystemGlobbing integration for Zio.",
                url: "https://shmuelie.github.io/Shmuelie.Zio/",
                image: "https://shmuelie.github.io/Shmuelie.Zio/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "Shmuelie.WinRTServer",
                description: "Out-of-Process WinRT/COM Server.",
                url: "https://github.com/shmuelie/Shmuelie.WinRTServer",
                image: "https://raw.githubusercontent.com/shmuelie/Shmuelie.WinRTServer/main/Shmuelie.WinRTServer.Title.png"
            }
        ]
    },
    {
        id: "automation",
        title: "Shell, Automation & AI Tooling",
        description: "Agent skills, PowerShell modules, shell scripts, dotfiles, and editor extensions for developer workflows.",
        projects: [
            {
                "@type": "SoftwareSourceCode",
                name: "Shmuelie Copilot Skills",
                description: "Reusable Agent Plugins 1.0 skills grouped into 14 focused plugins for GitHub Copilot CLI, Copilot app, VS Code, Claude, Codex, and Agent Skills harnesses.",
                url: "https://shmuelie.github.io/shmuelie-skills/",
                image: "https://shmuelie.github.io/shmuelie-skills/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "Shmuelie PowerShell Modules",
                description: "Independently versioned PowerShell 7.4+ modules for Git, GitHub Copilot CLI, Node.js, .NET, Visual Studio, DSC v3, Dev Tunnels, and developer tooling.",
                url: "https://shmuelie.github.io/powershell-modules/",
                image: "https://shmuelie.github.io/powershell-modules/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "bash-scripts",
                description: "Portable Bash ports of Shmuelie PowerShell modules for Git, GitHub Copilot CLI, Dev Tunnels, Node.js, .NET SDK, and Linux/WSL developer tooling.",
                url: "https://shmuelie.github.io/bash-scripts/",
                image: "https://shmuelie.github.io/bash-scripts/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "shmuelie/environment",
                description: "Cross-platform dotfiles, shell profiles, Microsoft DSC v3 configurations, and developer tool setups for Linux/WSL and Windows.",
                url: "https://shmuelie.github.io/environment/",
                image: "https://shmuelie.github.io/environment/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "Embedded Languages",
                description: "Syntax highlighting and interactive language tooling forwarded from installed providers inside YAML block-scalars and Markdown code blocks in Visual Studio Code.",
                url: "https://shmuelie.github.io/vscode-embedded-languages/",
                image: "https://shmuelie.github.io/vscode-embedded-languages/images/social-preview.png"
            }
        ]
    },
    {
        id: "web",
        title: "Web & Browser",
        description: "Custom elements, browser utilities, and front-end tooling.",
        projects: [
            {
                "@type": "SoftwareSourceCode",
                name: "shieldsio-elements",
                description: "Zero-dependency TypeScript ES2020 Web Components and helpers for Shields.io static, dynamic, and Simple Icons badges.",
                url: "https://shmuelie.github.io/shieldsio-elements/",
                image: "https://shmuelie.github.io/shieldsio-elements/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "hashed-es6",
                description: "TypeScript ES2020 library for serializing application state from multiple independent providers into location.hash.",
                url: "https://shmuelie.github.io/hashed-es6/",
                image: "https://shmuelie.github.io/hashed-es6/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "microdata-tooling",
                description: "Zero-dependency TypeScript ESM library for reading, parsing, and applying WHATWG HTML Microdata on DOM trees.",
                url: "https://shmuelie.github.io/microdata-tooling/",
                image: "https://shmuelie.github.io/microdata-tooling/images/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "user-scripts",
                description: "User Scripts for Tampermonkey.",
                url: "https://github.com/shmuelie/user-scripts"
            }
        ]
    },
    {
        id: "embedded",
        title: "Hardware & Embedded",
        description: "Custom firmware and integrations for embedded hardware devices.",
        projects: [
            {
                "@type": "SoftwareSourceCode",
                name: "mfi-custom-code",
                description: "Custom C++ firmware apps for Ubiquiti's mFi power devices — Home Assistant MQTT auto-discovery client, REST API server, and CLI tool.",
                url: "https://github.com/shmuelie/mfi-custom-code"
            }
        ]
    }
];
