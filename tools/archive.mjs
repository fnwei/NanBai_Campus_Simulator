import { execFileSync } from 'node:child_process';
import { dirname } from 'node:path';

// Use UTF-8 for Chinese paths and '/' for ZIP entries on all Windows locales.
export function archiveDirectory(folder, archive) {
  execFileSync('powershell.exe', ['-NoProfile','-NonInteractive','-Command',`
    $ErrorActionPreference = 'Stop'
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $prefix = [IO.Path]::GetDirectoryName($env:NZ_FOLDER).Length + 1
    $zip = [IO.Compression.ZipFile]::Open($env:NZ_ARCHIVE, [IO.Compression.ZipArchiveMode]::Create, [Text.Encoding]::UTF8)
    try {
        foreach ($file in [IO.Directory]::EnumerateFiles($env:NZ_FOLDER, '*', [IO.SearchOption]::AllDirectories)) {
            $entry = $file.Substring($prefix).Replace([IO.Path]::DirectorySeparatorChar, [char]'/')
            [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file, $entry)
        }
    } finally { $zip.Dispose() }
`], {stdio:'inherit',cwd:dirname(folder),env:{...process.env,NZ_FOLDER:folder,NZ_ARCHIVE:archive}});
}
