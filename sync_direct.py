import csv
import json
import urllib.request
import urllib.error
import ssl
import sys

# Supabase configuration
url = "https://fbvhvgnflslqnosjmomz.supabase.co/rest/v1/google_sheets_sync"
headers = {
    "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZidmh2Z25mbHNscW5vc2ptb216Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyNjk5NjIsImV4cCI6MjA4Nzg0NTk2Mn0.AVGod8B0fnbRUdp3xHjHQAsYtDl9s0y8X9xLkrM5Eow",
    "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZidmh2Z25mbHNscW5vc2ptb216Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyNjk5NjIsImV4cCI6MjA4Nzg0NTk2Mn0.AVGod8B0fnbRUdp3xHjHQAsYtDl9s0y8X9xLkrM5Eow",
    "Content-Type": "application/json",
    "Prefer": "return=minimal"
}

csv_file = "/Users/dakshkhedekar/antigravity_dashboard/data.csv"

# Bypass SSL certificates verification
context = ssl._create_unverified_context()

def send_request(data):
    req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=headers, method='POST')
    try:
        with urllib.request.urlopen(req, context=context) as response:
            return response.getcode()
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code} - {e.read().decode()}")
        return e.code
    except Exception as e:
        print(f"Error: {str(e)}")
        return 0

def sync():
    try:
        with open(csv_file, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            total_rows = 0
            batch = []
            for row in reader:
                # Map the flat CSV row directly to the table columns
                batch.append(row)
                if len(batch) >= 100:
                    code = send_request(batch)
                    if code not in [200, 201, 204]:
                        print(f"Error in batch. Status code: {code}")
                        return
                    total_rows = total_rows + len(batch)  # type: ignore
                    print(f"Inserted {total_rows} rows...")
                    batch = []
            
            if batch:
                code = send_request(batch)
                if code not in [200, 201, 204]:
                    print(f"Error in final batch. Status code: {code}")
                    return
                current_batch_len = len(batch)
                total_rows = total_rows + current_batch_len  # type: ignore
                print(f"Inserted final {current_batch_len} rows. Total: {total_rows}")

    except Exception as e:
        print(f"Exception: {str(e)}")

if __name__ == "__main__":
    sync()
