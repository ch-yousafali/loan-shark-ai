# LoanShark AI Frontend

This frontend is a static HTML/CSS/JS app that calls the backend at `http://localhost:8000`.

## Run locally

From the `frontend/` folder, run:

```bash
python3 -m http.server 3000
```

Then open:

- `http://127.0.0.1:3000`

## Notes

- The analyzer sends requests to the backend endpoint:
  - `POST /analyze` for pasted text
  - `POST /analyze/file` for text file uploads
- Make sure the backend is running on port `8000` before using the frontend.
