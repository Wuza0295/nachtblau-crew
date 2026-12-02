#!/bin/bash
set -ouex pipefail

chmod 755 /usr/bin/silk-* 2>/dev/null || true
chmod 755 /usr/libexec/silk/* 2>/dev/null || true
chmod 755 /usr/libexec/silk/connect-server 2>/dev/null || true
systemctl enable silk-firstboot.service 2>/dev/null || true
systemctl enable silk-plug.service 2>/dev/null || true
systemctl enable bluetooth.service 2>/dev/null || true

# Podman socket für Distrobox/Dev
systemctl enable podman.socket 2>/dev/null || true

# Fedora 41+ ships tuned-ppd as the power-profiles-daemon API replacement.
# Enable the upstream services and avoid installing the conflicting legacy daemon.
systemctl enable tuned.service 2>/dev/null || true
systemctl enable tuned-ppd.service 2>/dev/null || true

# Cache aufräumen
dnf5 clean all
rm -rf /tmp/* /var/tmp/* 2>/dev/null || true

echo "Finalize done."
