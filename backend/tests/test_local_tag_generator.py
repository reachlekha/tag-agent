"""Tests for local tag generation."""

from services.local_tag_generator import generate_tags_local

ARTICLE = """# Configuring LDAP Group Sync on OpenShift OAuth Broker

This article explains how to configure LDAP group synchronization with the
OpenShift OAuth broker using htpasswd and identity provider federation.

## Prerequisites

Ensure OpenShift 4.14+ is installed with cluster-admin access.

## LDAP sync procedure

Run `oc adm groups sync` to sync LDAP groups. The openshift-ldap-sync cronjob
handles periodic synchronization for enterprise identity management.
"""


def test_local_generates_distinctive_tags():
    tags, model, warnings = generate_tags_local(ARTICLE)
    assert model == "local-extractor"
    assert 1 <= len(tags) <= 4
    assert any("ldap" in t or "oauth" in t or "openshift" in t for t in tags)
    assert "configuration" not in tags
    assert "troubleshooting" not in tags


def test_local_no_api_key_needed():
    tags, _, _ = generate_tags_local(ARTICLE)
    assert isinstance(tags, list)
