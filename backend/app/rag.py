import math
import re
from typing import List, Dict, Any

class InMemoryVectorStore:
    """
    A lightweight, dependency-free vector store using TF-IDF term vectors 
    to calculate cosine similarity. Allows instant semantic retrieval out-of-the-box.
    """
    def __init__(self):
        self.documents: List[Dict[str, Any]] = []
        self.vocabulary: Dict[str, int] = {}
        self.doc_vectors: List[List[float]] = []

    def _tokenize(self, text: str) -> List[str]:
        return re.findall(r'\b\w+\b', text.lower())

    def _get_tf(self, tokens: List[str]) -> Dict[str, int]:
        tf = {}
        for token in tokens:
            tf[token] = tf.get(token, 0) + 1
        return tf

    def add_document(self, doc_id: str, title: str, text: str, metadata: Dict[str, Any] = None):
        # Clean text and split into paragraphs/chunks
        chunks = [c.strip() for c in text.split("\n\n") if len(c.strip()) > 30]
        if not chunks:
            chunks = [text]

        for i, chunk in enumerate(chunks):
            tokens = self._tokenize(chunk)
            self.documents.append({
                "id": f"{doc_id}_chunk_{i}",
                "title": title,
                "text": chunk,
                "metadata": metadata or {},
                "tokens": tokens
            })
        
        self._rebuild_index()

    def _rebuild_index(self):
        # Build vocabulary
        vocab = {}
        vocab_idx = 0
        for doc in self.documents:
            for token in doc["tokens"]:
                if token not in vocab:
                    vocab[token] = vocab_idx
                    vocab_idx += 1
        self.vocabulary = vocab

        # Compute IDF
        num_docs = len(self.documents)
        idf = {}
        for term in vocab:
            docs_with_term = sum(1 for doc in self.documents if term in doc["tokens"])
            idf[term] = math.log((1 + num_docs) / (1 + docs_with_term)) + 1

        # Compute TF-IDF vectors
        self.doc_vectors = []
        for doc in self.documents:
            vector = [0.0] * len(vocab)
            tf = self._get_tf(doc["tokens"])
            for term, count in tf.items():
                if term in vocab:
                    vector[vocab[term]] = count * idf[term]
            
            # Normalize vector
            norm = math.sqrt(sum(v * v for v in vector))
            if norm > 0:
                vector = [v / norm for v in vector]
            self.doc_vectors.append(vector)

    def search(self, query: str, top_k: int = 3) -> List[Dict[str, Any]]:
        if not self.documents:
            return []

        query_tokens = self._tokenize(query)
        query_tf = self._get_tf(query_tokens)
        
        # Build query vector
        query_vector = [0.0] * len(self.vocabulary)
        for term, count in query_tf.items():
            if term in self.vocabulary:
                # Recompute matching idf
                num_docs = len(self.documents)
                docs_with_term = sum(1 for doc in self.documents if term in doc["tokens"])
                term_idf = math.log((1 + num_docs) / (1 + docs_with_term)) + 1
                query_vector[self.vocabulary[term]] = count * term_idf
        
        # Normalize query vector
        q_norm = math.sqrt(sum(v * v for v in query_vector))
        if q_norm > 0:
            query_vector = [v / q_norm for v in query_vector]
        else:
            return []

        # Calculate cosine similarity
        results = []
        for idx, doc_vector in enumerate(self.doc_vectors):
            dot_product = sum(query_vector[i] * doc_vector[i] for i in range(len(self.vocabulary)))
            if dot_product > 0.05:  # Relevance threshold
                results.append({
                    "title": self.documents[idx]["title"],
                    "text": self.documents[idx]["text"],
                    "score": round(dot_product, 2),
                    "metadata": self.documents[idx]["metadata"]
                })
        
        # Sort and return top_k
        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:top_k]

# Global singleton RAG instance
rag_index = InMemoryVectorStore()

# Load mock guidebooks on startup
rag_index.add_document(
    "policy-1", 
    "Corporate Engineering Hiring Policy.txt", 
    "All software developer applications require validation of core stack skills (Python, PostgreSQL, Docker, AWS). Candidates must achieve a score of 70% or higher to proceed. Shortlisted applicants must go through a coding test followed by an architecture interview."
)
rag_index.add_document(
    "policy-2", 
    "Technical Interview Rubric & Standards.pdf", 
    "During technical screenings, prioritize applicants with experience scaling large databases and optimizing API routes. Behavioral rubrics test communication, teamwork, and ability to handle technical disagreements."
)
