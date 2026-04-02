import pytest
from scripts.utils import get_labels


def test_get_labels():
    labels = get_labels()
    assert isinstance(labels, list)
    assert len(labels) > 0
    assert all(isinstance(label, str) for label in labels)
