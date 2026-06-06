"""Tests for distinctive tag selection logic."""

from services.tag_selector import select_distinctive_tags

ARTICLE = """# Configuring LDAP Group Sync on OpenShift OAuth Broker

This article explains how to configure LDAP group synchronization with the
OpenShift OAuth broker using htpasswd and identity provider federation.

## Prerequisites

Ensure OpenShift 4.14+ is installed.

## LDAP sync procedure

Run oc adm groups sync to sync LDAP groups. The openshift-ldap-sync cronjob
handles periodic synchronization.

Common words like configuration and troubleshooting appear many times in
configuration guides but should not become tags alone.
"""


def test_rejects_generic_frequency_tags():
    raw = ["configuration", "troubleshooting", "openshift-ldap-sync", "guide"]
    tags, warnings = select_distinctive_tags(raw, ARTICLE)
    assert "configuration" not in tags
    assert "troubleshooting" not in tags
    assert "guide" not in tags
    assert "openshift-ldap-sync" in tags


def test_caps_at_four_tags():
    raw = [
        "openshift-ldap-sync",
        "oauth-broker-htpasswd",
        "identity-provider-federation",
        "oc-adm-groups-sync",
        "openshift-4-14",
    ]
    tags, _ = select_distinctive_tags(raw, ARTICLE)
    assert len(tags) <= 4


def test_prefers_compound_specific_tags():
    raw = ["openshift", "ldap", "openshift-oauth-broker"]
    tags, _ = select_distinctive_tags(raw, ARTICLE)
    assert "openshift-oauth-broker" in tags
    assert "openshift" not in tags
