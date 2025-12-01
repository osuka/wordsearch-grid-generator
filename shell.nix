{ pkgs ? import <nixpkgs> {} }:

pkgs.mkShell {
  packages = [
    pkgs.nodejs_24
    pkgs.python3
    (import /etc/nixos/claude-code.nix { inherit pkgs; })
  ];
}
