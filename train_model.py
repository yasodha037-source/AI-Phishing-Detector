import pandas as pd
import pickle
import re

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

from tensorflow.keras.preprocessing.text import Tokenizer
from tensorflow.keras.preprocessing.sequence import pad_sequences

from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Embedding, Conv1D, GlobalMaxPooling1D, Dense, Dropout

# ===========================
# Load Dataset
# ===========================

dataset = pd.read_csv("dataset/phishing.csv")

# If CSV contains one column like "url\tlabel"
if len(dataset.columns) == 1:

    dataset = pd.read_csv(
        "dataset/phishing.csv",
        sep="\t"
    )

print(dataset.columns)
print(dataset.head())

# ===========================
# Clean URL
# ===========================

def clean_url(url):

    url = str(url).lower()

    url = re.sub(r"https?://", "", url)

    url = re.sub(r"www\.", "", url)

    return url

dataset["url"] = dataset["url"].apply(clean_url)

# ===========================
# Encode Labels
# ===========================

encoder = LabelEncoder()

dataset["label"] = encoder.fit_transform(dataset["label"])

# ===========================
# Tokenizer
# ===========================

MAX_WORDS = 10000

MAX_LENGTH = 120

tokenizer = Tokenizer(num_words=MAX_WORDS)

tokenizer.fit_on_texts(dataset["url"])

X = tokenizer.texts_to_sequences(dataset["url"])

X = pad_sequences(X, maxlen=MAX_LENGTH)

y = dataset["label"]

# ===========================
# Split
# ===========================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

# ===========================
# CNN
# ===========================

model = Sequential()

model.add(
    Embedding(
        input_dim=MAX_WORDS,
        output_dim=64
    )
)

model.add(
    Conv1D(
        filters=128,
        kernel_size=5,
        activation="relu"
    )
)

model.add(GlobalMaxPooling1D())

model.add(Dropout(0.5))

model.add(Dense(64, activation="relu"))

model.add(Dense(1, activation="sigmoid"))

model.compile(
    optimizer="adam",
    loss="binary_crossentropy",
    metrics=["accuracy"]
)

model.summary()

# ===========================
# Train
# ===========================

model.fit(
    X_train,
    y_train,
    epochs=5,
    batch_size=32,
    validation_split=0.2
)

# ===========================
# Evaluate
# ===========================

loss, accuracy = model.evaluate(
    X_test,
    y_test
)

print()

print("Accuracy :", accuracy)

# ===========================
# Save
# ===========================

model.save("model.keras")

with open("tokenizer.pkl", "wb") as f:
    pickle.dump(tokenizer, f)

with open("label_encoder.pkl", "wb") as f:
    pickle.dump(encoder, f)

print()

print("Training Completed Successfully")