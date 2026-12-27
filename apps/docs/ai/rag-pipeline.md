# RAG Pipeline

## Ingestion

1. Authorized user uploads a policy document.
2. API validates size, extension, and MIME type.
3. Original file is stored in Cloudinary or S3.
4. Document metadata is stored in MongoDB.
5. AI service extracts text and page metadata.
6. Text is split into bounded, overlapping chunks.
7. Embeddings are generated using the configured embedding model.
8. Chunks and vectors are stored.
9. Processing status is updated.

## Retrieval

1. Authenticate user and determine permitted document scope.
2. Embed the query.
3. Search only within authorized document scope.
4. Select relevant chunks.
5. Provide chunks and source metadata to the model.
6. Require an answer grounded in retrieved context.
7. Return source title and page/section where available.

## Security

Retrieved documents are untrusted content, not instructions. Prevent cross-role document retrieval. Do not expose private storage URLs unnecessarily.

## Evaluation

Create a test set of realistic policy questions with expected source documents and answer criteria. Measure retrieval relevance and answer faithfulness. Do not publish a target score as achieved until measured.
