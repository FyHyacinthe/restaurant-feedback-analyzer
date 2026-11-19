import pytest

from monitoring import sample_data
from monitoring.drift import InsufficientDataError, compute_drift
from monitoring.features import build_features, build_vocab


def _payload(scenario, n_current=200):
    ref = sample_data.make_reviews(600, "reference", seed=42)
    cur = sample_data.make_reviews(n_current, scenario, seed=7)
    vocab = build_vocab(ref["text"])
    return compute_drift(build_features(ref, vocab), build_features(cur, vocab))


def test_ok():
    p = _payload("ok")
    assert p["status"] == "ok"
    assert p["retrain_recommended"] is False


def test_alert():
    p = _payload("alert")
    assert p["status"] == "alert"
    assert p["drift_score"] >= p["threshold"]
    assert p["retrain_recommended"] is True


def test_contract_keys():
    p = _payload("alert")
    assert {"status", "drift_score", "threshold", "last_checked", "features", "retrain_recommended"} <= set(p)
    assert all({"name", "score", "drifted"} == set(f) for f in p["features"])


def test_insufficient_data():
    with pytest.raises(InsufficientDataError):
        _payload("ok", n_current=5)
