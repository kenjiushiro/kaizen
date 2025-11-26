export interface DriveFile {
  id: string;
  kind: string;
  mimeType: string;
  name: string;
}

export interface DriveResponse {
  files: DriveFile[];
  incompleteSearch: boolean;
  kind: string;
}
