"""
File storage API endpoints.

This module provides endpoints for retrieving files from S3 storage.
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from io import BytesIO

from app.services.s3_service import s3_service

router = APIRouter()


@router.get("/files/{filename}")
async def get_file(filename: str):
    """
    Retrieve a file from S3 storage as raw bytes.

    Args:
        filename: Name or path of the file to retrieve (e.g., 'document.pdf')

    Returns:
        Raw file content with appropriate content type

    Raises:
        HTTPException: 404 if file not found, 500 if retrieval fails
    """
    try:
        # Get file from S3
        file_content = s3_service.get_file(filename)

        if file_content is None:
            raise HTTPException(
                status_code=404,
                detail=f"File '{filename}' not found in storage"
            )

        # Determine content type based on file extension
        content_type = "application/pdf"  # Default to PDF
        if filename.endswith(".pdf"):
            content_type = "application/pdf"
        elif filename.endswith(".txt"):
            content_type = "text/plain"
        elif filename.endswith(".json"):
            content_type = "application/json"
        elif filename.endswith(".png"):
            content_type = "image/png"
        elif filename.endswith(".jpg") or filename.endswith(".jpeg"):
            content_type = "image/jpeg"

        # Return file as streaming response
        return StreamingResponse(
            iter([file_content]),
            media_type=content_type,
            headers={
                "Content-Disposition": f"attachment; filename=\"{filename}\""
            }
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error retrieving file: {str(e)}"
        )


@router.get("/files")
async def list_files(prefix: str = ""):
    """
    List all files in S3 storage, optionally filtered by prefix.

    Args:
        prefix: Prefix to filter files (e.g., 'pdfs/')

    Returns:
        List of file keys/paths

    Raises:
        HTTPException: 500 if listing fails
    """
    try:
        files = s3_service.list_files(prefix)
        return {"files": files, "count": len(files)}
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error listing files: {str(e)}"
        )

