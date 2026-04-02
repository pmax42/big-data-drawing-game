import torch
import torch.nn as nn
import os


# Modèle retenu
class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(1, 16, kernel_size=3, padding=1),
            nn.BatchNorm2d(16),
            nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Conv2d(16, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Flatten(),
            nn.Linear(128, 256),
            nn.ReLU(),
            nn.Dropout(0.5),
            nn.Linear(256, 21),
        )

    def forward(self, x):
        return self.net(x)


def load_model() -> Model:
    device = torch.device("cpu")
    model = Model().to(device)
    path = os.path.join(os.path.dirname(__file__), "../models/model.pt")

    if not os.path.exists(path):
        raise FileNotFoundError(
            f"Fichier de modèle introuvable : {path}. "
            "Veuillez mettre model.pt dans le dossier ml/models."
        )

    model.load_state_dict(torch.load(path, map_location=device))
    model.eval()
    return model
