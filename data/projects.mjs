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
                name: "windows-tmux",
                description: "Windows Terminal Multiplexer (wtmux) — run multiple terminal sessions in one window, split into panes, and detach/reattach so your work keeps running. tmux-compatible config.",
                url: "https://shmuelie.github.io/windows-tmux/",
                image: "https://shmuelie.github.io/windows-tmux/assets/og-image.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "modern-meeter",
                description: "A modern Fluent Design UI for VoiceMeeter (Basic/Banana/Potato) — full mixer with live level meters, VBAN, MIDI, and a PowerToys Command Palette extension. Self-contained WinUI 3 app on the Microsoft Store.",
                url: "https://shmuelie.github.io/modern-meeter/"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "dev-tunnel-ui",
                description: "Native WinUI 3 dashboard and system tray companion for Microsoft Dev Tunnels, with an integrated OpenSSH ProxyCommand helper and DSC v3 resource host.",
                url: "https://shmuelie.github.io/dev-tunnel-ui/",
                image: "https://raw.githubusercontent.com/shmuelie/dev-tunnel-ui/main/assets/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "winget-local-redirector",
                description: "Native AOT localhost WinGet REST source hosted in a Windows system-tray app, serving Azure Pipelines build artifacts, Azure Artifacts feeds, and GitHub Releases using local credentials, with DSC v3 support.",
                url: "https://shmuelie.github.io/winget-local-redirector/",
                image: "https://raw.githubusercontent.com/shmuelie/winget-local-redirector/main/assets/social-preview.png"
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
                description: "Portable, trim-safe, NativeAOT-compatible .NET 10 libraries and tooling for Microsoft Desired State Configuration (DSC) v3.",
                url: "https://shmuelie.github.io/Shmuelie.Dsc/",
                image: "https://raw.githubusercontent.com/shmuelie/Shmuelie.Dsc/main/assets/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "Shmuelie.MSBuild",
                description: "Reusable MSBuild tasks and SDKs for archive compression/extraction, NuGet publishing, and multi-app MSIX packaging.",
                url: "https://shmuelie.github.io/Shmuelie.MSBuild/",
                image: "https://raw.githubusercontent.com/shmuelie/Shmuelie.MSBuild/main/assets/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "Shmuelie.Zio",
                description: "Trim-safe, NativeAOT-compatible .NET 10 extensions, custom IFileSystem implementations, and FileSystemGlobbing integration for Zio.",
                url: "https://shmuelie.github.io/Shmuelie.Zio/",
                image: "https://raw.githubusercontent.com/shmuelie/Shmuelie.Zio/main/assets/social-preview.png"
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
        description: "Agent skills, PowerShell modules, and shell scripts for developer workflows.",
        projects: [
            {
                "@type": "SoftwareSourceCode",
                name: "shmuelie-skills",
                description: "Public portable agent skills grouped into 14 focused plugins for GitHub Copilot, VS Code, Claude, and OpenAI Codex — covering .NET/WinUI 3, MSIX/Store, PowerShell/DSC, CI/GitHub, TypeScript, embedded C++, and homelab workflows.",
                url: "https://shmuelie.github.io/shmuelie-skills/",
                image: "https://raw.githubusercontent.com/shmuelie/shmuelie-skills/main/assets/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "powershell-modules",
                description: "Independently versioned PowerShell modules for Git, GitHub Copilot CLI, Node.js, .NET, Visual Studio, Dev Tunnels, DSC v3, and general developer tooling.",
                url: "https://shmuelie.github.io/powershell-modules/",
                image: "https://raw.githubusercontent.com/shmuelie/powershell-modules/main/assets/social-preview.png"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "bash-scripts",
                description: "A bash port of shmuelie/powershell-modules: Git, GitHub Copilot CLI, Node.js, and general developer tooling.",
                url: "https://github.com/shmuelie/bash-scripts",
                image: "https://raw.githubusercontent.com/shmuelie/bash-scripts/main/assets/social-preview.png"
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
                description: "Custom HTML Elements and helpers for Shields.io.",
                url: "https://shmuelie.github.io/shieldsio-elements/"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "hashed-es6",
                description: "Serialize state from multiple providers using location.hash.",
                url: "https://shmuelie.github.io/hashed-es6/"
            },
            {
                "@type": "SoftwareSourceCode",
                name: "microdata-tooling",
                description: "Provides tooling to help using micro data from TypeScript/JavaScript.",
                url: "https://shmuelie.github.io/microdata-tooling/"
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
