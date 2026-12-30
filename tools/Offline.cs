// Build with the .NET Framework compiler already included with Windows.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;

internal static class Offline {
    static readonly Dictionary<string, string> Types = new Dictionary<string, string> {
        {".html","text/html; charset=utf-8"}, {".js","text/javascript; charset=utf-8"},
        {".css","text/css; charset=utf-8"}, {".json","application/json"}, {".wasm","application/wasm"},
        {".png","image/png"}, {".jpg","image/jpeg"}, {".ico","image/x-icon"}, {".bin","application/octet-stream"}
    };
    // Only serve paths from this startup snapshot. URL text never becomes a filesystem path.
    static readonly Dictionary<string, string> Files = new Dictionary<string, string>();
    static string host;
    static void Index(DirectoryInfo folder, string prefix) {
        if ((folder.Attributes & FileAttributes.ReparsePoint) != 0) return;
        foreach (FileInfo file in folder.GetFiles()) {
            if (Types.ContainsKey(file.Extension) && (file.Attributes & FileAttributes.ReparsePoint) == 0)
                Files.Add(prefix + file.Name, file.FullName);
        }
        foreach (DirectoryInfo dir in folder.GetDirectories()) Index(dir, prefix + dir.Name + "/");
    }
    static void Serve(TcpClient client) {
        using (client) {
            try {
                client.ReceiveTimeout = 4000;
                client.SendTimeout = 8000;
                NetworkStream stream = client.GetStream();
                byte[] buf = new byte[8192];
                int count = 0;
                string text;
                do {
                    int n = stream.Read(buf, count, buf.Length - count);
                    if (n == 0) return;
                    count += n;
                    text = Encoding.ASCII.GetString(buf, 0, count);
                } while (!text.Contains("\r\n\r\n"));
                string[] parts = text.Split(new[] {"\r\n"}, StringSplitOptions.None);
                string[] request = parts[0].Split(' ');
                if (request.Length != 3 || (request[0] != "GET" && request[0] != "HEAD")) return;
                if (!Array.Exists(parts, s => s.Equals("Host: " + host, StringComparison.OrdinalIgnoreCase))) return;
                string name = Uri.UnescapeDataString(request[1].Split('?')[0]);
                string path;
                if (!Files.TryGetValue(name == "/" ? "/index.html" : name, out path)) {
                    byte[] missing = Encoding.ASCII.GetBytes("HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
                    stream.Write(missing, 0, missing.Length);
                    return;
                }
                using (FileStream file = File.OpenRead(path)) {
                    string headers = "HTTP/1.1 200 OK\r\nConnection: close\r\nCache-Control: no-store\r\n" +
                        "X-Content-Type-Options: nosniff\r\nContent-Type: " + Types[Path.GetExtension(path)] +
                        "\r\nContent-Length: " + file.Length + "\r\n\r\n";
                    byte[] head = Encoding.ASCII.GetBytes(headers);
                    stream.Write(head, 0, head.Length);
                    if (request[0] == "GET") file.CopyTo(stream);
                }
            } catch (IOException) {} catch (SocketException) {} catch (UnauthorizedAccessException) {}
        }
    }
    static int Main(string[] args) {
        Console.OutputEncoding = Encoding.UTF8;
        var product = typeof(Offline).Assembly.GetName();
        string title = product.Name + "  v" + product.Version.ToString(3);
        Console.Title = title;
        try {
            Index(new DirectoryInfo(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "web")), "/");
            if (!Files.ContainsKey("/index.html")) throw new FileNotFoundException("请先解压整个文件夹。");
            // Allow side-by-side comparisons with the earlier campus builds.
            TcpListener server;
            int port = 7463;
            while (true) {
                server = new TcpListener(IPAddress.Loopback, port);
                try { server.Start(); break; }
                catch (SocketException error) {
                    if (error.SocketErrorCode != SocketError.AddressAlreadyInUse || port == 7479) throw;
                    port++;
                }
            }
            if (port != 7463)
                Console.Error.WriteLine("原预览仍在运行，使用 " + port + " 对照试玩。不同地址的相册和存档独立。");
            host = "127.0.0.1:" + ((IPEndPoint)server.LocalEndpoint).Port;
            string url = "http://" + host + "/";
            Console.WriteLine(url);
            Console.WriteLine(title + "   |   遵义市南白中学");
            Console.WriteLine("浏览器未打开时，请复制上方地址。关闭此窗口即可停止本地服务。");
            if (args.Length == 0) {
                try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); }
                catch (System.ComponentModel.Win32Exception) {}
            }
            while (true) {
                TcpClient client = server.AcceptTcpClient();
                ThreadPool.QueueUserWorkItem(state => Serve((TcpClient)state), client);
            }
        } catch (Exception e) {
            Console.Error.WriteLine(e.Message);
            if (args.Length == 0) Console.ReadLine();
            return 1;
        }
    }
}
