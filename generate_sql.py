import csv
import json

def generate_sql():
    with open('data.csv', 'r') as f:
        reader = csv.DictReader(f)
        
        sql_batches = []
        current_batch = []
        
        for i, row in enumerate(reader):
            # Clean data for SQL
            row_json = json.dumps(row)
            row_json_escaped = row_json.replace("'", "''")
            current_batch.append(f"('{row_json_escaped}')")
            
            if (i + 1) % 100 == 0:
                sql_batches.append(f"INSERT INTO public.google_sheets_sync (data) VALUES {','.join(current_batch)};")
                current_batch = []
        
        if current_batch:
            sql_batches.append(f"INSERT INTO public.google_sheets_sync (data) VALUES {','.join(current_batch)};")
            
        with open('sync_data.sql', 'w') as f_out:
            f_out.write('\n'.join(sql_batches))
        
        print(f"Generated SQL with {len(sql_batches)} batches.")

if __name__ == "__main__":
    generate_sql()
