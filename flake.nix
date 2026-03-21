{
  inputs = {
    #nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

    claude-code-nix = {
      url = "path:/etc/nixos/claude-code-nix/";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs = { self, nixpkgs, claude-code-nix, ... }:
  let
    systems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
    forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f system);
  in
  {
    devShells = forAllSystems (system:
      let
        pkgs = import nixpkgs {
          inherit system;
          config.allowUnfree = true;
          overlays = [
            claude-code-nix.overlays.default
          ];
        };

      in
      {
        default = pkgs.mkShell {
          packages = with pkgs; [
            claude-code-nix.packages.${system}.claude-code
            #claude-code
            nodejs_24
            gh
            eza
            starship
            gradle
            unzip
            wget
            curl
            opencode
          ];

          shellHook = ''
            alias ls="eza --icons"

            export STARSHIP_CONFIG=$PWD/.starship.toml
            if command -v starship >/dev/null 2>&1; then
              eval "$(starship init bash)" || true
            fi
          '';
        };
      });
  };
}
