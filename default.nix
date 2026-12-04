{
  pkgs ? import sources.nixpkgs { },
  sources ? import ./npins,
}:
let
  playwrightCli = pkgs.buildNpmPackage {
    pname = "playwright-cli";
    inherit ((builtins.fromJSON (builtins.readFile (sources."playwright-cli" + "/package.json"))))
      version
      ;
    src = sources."playwright-cli";
    npmDepsHash = "sha256-MWBo2GleWToU5Z7c6njOIWaWzcmokY5wf6FRxHqw4H4=";
    dontNpmBuild = true;
  };
in
{
  shell = pkgs.mkShell {
    packages = with pkgs; [
      nodejs_26
      pnpm_12
      uv
      bash-language-server
      marksman
      nixd
      svelte-language-server
      taplo
      vscode-langservers-extracted
      yaml-language-server
      docker-compose
      playwrightCli
      prek
      npins
    ];

    shellHook = ''
      export UV_CACHE_DIR="$PWD/.uv-cache"
      export UV_TOOL_DIR="$PWD/.uv-tools"
      export UV_PYTHON_INSTALL_DIR="$PWD/.uv-python"

      mkdir -p "$UV_CACHE_DIR" "$UV_TOOL_DIR" "$UV_PYTHON_INSTALL_DIR"
    '';
  };
}
