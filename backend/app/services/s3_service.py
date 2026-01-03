"""
Storage Service for handling file operations with Supabase Storage.

This module provides utilities for interacting with Supabase Storage
which is S3-compatible.
"""

from typing import Optional, List

from app.core.config import settings
from app.core.database import get_supabase_client


class S3Service:
    """
    Service for handling storage operations with Supabase Storage.

    Attributes:
        supabase: Supabase client instance
        bucket: Storage bucket name
    """

    def __init__(self):
        """Initialize Supabase Storage client."""
        self.supabase = get_supabase_client()
        self.bucket = settings.SUPABASE_S3_BUCKET

    def get_file(self, file_key: str) -> Optional[bytes]:
        """
        Retrieve a file from Supabase Storage.

        Args:
            file_key: Path/key of the file in bucket (e.g., 'pdfs/document.pdf')

        Returns:
            File content as bytes, or None if file not found

        Raises:
            Exception: If storage operation fails
        """
        try:
            response = self.supabase.storage.from_(self.bucket).download(file_key)
            return response
        except Exception as e:
            error_str = str(e).lower()
            # Check if file not found
            if "404" in error_str or "not found" in error_str:
                return None
            raise Exception(f"Error retrieving file from storage: {str(e)}")

    def upload_file(self, file_key: str, file_content: bytes, content_type: str = "application/octet-stream") -> bool:
        """
        Upload a file to Supabase Storage.

        Args:
            file_key: Path/key where file will be stored
            file_content: File content as bytes
            content_type: MIME type of the file

        Returns:
            True if upload successful

        Raises:
            Exception: If upload fails
        """
        try:
            self.supabase.storage.from_(self.bucket).upload(
                path=file_key,
                file=file_content,
                file_options={"content-type": content_type}
            )
            return True
        except Exception as e:
            raise Exception(f"Error uploading file to storage: {str(e)}")

    def delete_file(self, file_key: str) -> bool:
        """
        Delete a file from Supabase Storage.

        Args:
            file_key: Path/key of the file to delete

        Returns:
            True if deletion successful

        Raises:
            Exception: If delete fails
        """
        try:
            self.supabase.storage.from_(self.bucket).remove([file_key])
            return True
        except Exception as e:
            raise Exception(f"Error deleting file from storage: {str(e)}")

    def list_files(self, prefix: str = "") -> List[str]:
        """
        List all files in bucket with optional prefix filter.

        Args:
            prefix: Prefix to filter files (e.g., 'pdfs/')

        Returns:
            List of file keys

        Raises:
            Exception: If listing fails
        """
        try:
            response = self.supabase.storage.from_(self.bucket).list(path=prefix)

            # Extract file names from response
            files = []
            for item in response:
                if item.get("name"):
                    # Construct full path
                    full_path = f"{prefix}{item['name']}" if prefix else item['name']
                    files.append(full_path)

            return files
        except Exception as e:
            raise Exception(f"Error listing files from storage: {str(e)}")


# Global S3 service instance
s3_service = S3Service()

