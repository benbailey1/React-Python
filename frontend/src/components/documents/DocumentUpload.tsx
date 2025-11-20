import { useState, useRef } from 'react';
import { Upload, File, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { documentAPI } from '@/services/api';

interface DocumentUploadProps {
    onUploadSuccess: () => void;
}

function DocumentUpload({ onUploadSuccess }: DocumentUploadProps) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (file: File) => {
        // validate file type (currently only .txt, .md, .pdf supported)
        const allowedTypes = [
            'text/plain',
            'text/markdown; charset=UTF-8',
            'application/pdf'
        ];

        if (!allowedTypes.includes(file.type)) {
            alert('Please upload a PDF, TXT, or MD file')
            return;
        }

        // validate file size
        const maxSize = 10 * 1024 * 1024;
        if (file.size > maxSize) {
            alert('File size must be less than 10MB');
            return;
        }

        setSelectedFile(file);
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setIsUploading(true);
        setUploadProgress(0);

        try {
            // simulate progress
            const progressInterval = setInterval(() => {
                setUploadProgress((prev) => {
                    if (prev >= 90) {
                        clearInterval(progressInterval);
                        return 90;
                    }
                    return prev + 10;
                });
            }, 200);

            await documentAPI.upload(selectedFile);

            clearInterval(progressInterval);
            setUploadProgress(100);

            // reset state
            setTimeout(() => {
                setSelectedFile(null);
                setUploadProgress(0);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
                onUploadSuccess();
            }, 500);

        } catch (error) {
            console.error('Upload failed:', error);
            alert(`Upload failed: ${error}`);
            setUploadProgress(0);
        } finally {
            setIsUploading(false);
        }
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };


    return (
        <Card>
            <CardHeader>
                <CardTitle>Upload Document</CardTitle>
                <CardDescription>
                    Upload TXT, MD, or PDF files (max 10MB)
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">

                {/* Drag and Drop Zone */}
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`
                            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
                            transition-colors duration-200
                            ${isDragging
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                            }
                        `}
                        onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.txt,.md"
                                onChange={handleFileInputChange}
                                className="hidden"
                            />
                            
                            <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                            <p className="text-sm text-gray-600 mb-2">
                                <span className="font-semibold text-blue-600">Click to upload</span>{' '}
                                or drag and drop
                            </p>
                            <p className="text-xs text-gray-500">PDF, TXT, MD (max 10MB)</p>
                        </div>

                        {/* Selected File Display */}    
                        {selectedFile && (
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <File className="h-8 w-8 text-blue-600" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            {selectedFile.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {(selectedFile.size / 1024).toFixed(2)} KB
                                        </p>
                                    </div>
                                </div>
                                {!isUploading && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={handleRemoveFile}
                                        className="h-8 w-8"
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                )}
                            </div>
                        )}

                        {/* Upload Progress */}
                        {isUploading && (
                            <div className="space-y-2">
                                <Progress value={uploadProgress} className="h-2" />
                                <p className="text-xs text-gray-500 text-center">
                                    Uploading... {uploadProgress}%
                                </p>
                            </div>
                        )}
                        
                        {/* Upload Button */}
                        <Button
                            onClick={handleUpload}
                            disabled={!selectedFile || isUploading}
                            className="w-full"
                        >
                            {isUploading ? 'Uploading...' : 'Upload Document'}
                        </Button>
            </CardContent>
        </Card>
    );
}

export default DocumentUpload;