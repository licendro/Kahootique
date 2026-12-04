# Outils pour écrire les questions du programme (mode carrière).
# q(question, bonne réponse, mauvaise 1, mauvaise 2, mauvaise 3, e="explication")
# vf(affirmation, True/False, e="explication")


def q(text, good, *bad, e=None):
    assert 2 <= len(bad) + 1 <= 4, text
    return {'type': 'qcm', 'text': text, 'good': good, 'bad': list(bad), 'e': e}


def vf(text, truth, e=None):
    return {'type': 'vf', 'text': text, 'truth': bool(truth), 'e': e}
