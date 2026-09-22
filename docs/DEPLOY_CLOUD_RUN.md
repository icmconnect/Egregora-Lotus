# Deploy no Google Cloud Run

1.  Habilite a API Cloud Build e Cloud Run no seu projeto GCP.
2.  Configure o `FIREBASE_SERVICE_ACCOUNT` no painel de Secrets do Cloud Run com o JSON da sua conta de serviço.
3.  Execute o comando de deploy:
    ```bash
    gcloud run deploy egregora-lotus \
      --source . \
      --region us-east1 \
      --allow-unauthenticated \
      --min-instances 0 \
      --max-instances 3 \
      --memory 512Mi \
      --cpu 1 \
      --timeout 300 \
      --port 8080
    ```
4. Configure o mapeamento de domínio no console do Cloud Run.
