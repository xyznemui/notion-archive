---
title: "Documents"
source: "https://app.notion.com/p/4307a9dcc2cb8185959df4046cdc10d2"
last_edited: "unknown"
---

# Documents

<database url="https://app.notion.com/p/4307a9dcc2cb8185959df4046cdc10d2" inline="false">
The title of this Database is: Documents
<ancestor-path></ancestor-path>
Here are the Database's Data Sources:
You can use the "fetch" tool on the URL of any Data Source to see its full schema configuration.
<data-sources>
<data-source url="collection://4307a9dc-c2cb-8131-ab0e-000bd592ac5b" database-url="https://app.notion.com/p/4307a9dcc2cb8185959df4046cdc10d2">
The title of this Data Source is: Documents
The description of this Data Source is: Private home for durable agent guides, documents, plans, and project artifacts.

Here is the database's configurable state:
Properties with `readOnly: true` are synced or system-managed. Do not try to update their values with page update tools.
<data-source-state>
{"name":"Documents","schema":{"File & media":{"name":"File & media","type":"file"},"Last reviewed":{"name":"Last reviewed","querySqlColumns":{"columns":[{"name":"date:Last reviewed:start","sqlType":"TEXT"},{"name":"date:Last reviewed:end","sqlType":"TEXT"},{"name":"date:Last reviewed:is_datetime","sqlType":"INTEGER"}],"usage":"For connections.notion.querySql. Main schema name not queryable."},"type":"date"},"Name":{"name":"Name","type":"title"},"Type":{"name":"Type","options":[{"name":"Guide"},{"name":"Document"},{"name":"Plan"}],"type":"select"},"nr wa":{"name":"nr wa","type":"text"}},"schemaSummary":"Option colors are omitted; the \"get-data-source-property\" tool returns them.","url":"collection://4307a9dc-c2cb-8131-ab0e-000bd592ac5b"}
</data-source-state>

Here is the SQLite table definition for this data source.
<sqlite-table>
CREATE TABLE IF NOT EXISTS "collection://4307a9dc-c2cb-8131-ab0e-000bd592ac5b" (
	url TEXT UNIQUE,
	createdTime TEXT, -- ISO-8601 datetime string, automatically set. This is the canonical time for when the page was created.
	"date:Last reviewed:start" TEXT, -- ISO-8601 date or datetime string. Use the expanded property (date:<column_name>:start) to set this value.
	"date:Last reviewed:end" TEXT, -- ISO-8601 date or datetime string, can be empty. Must be NULL if the date is a single date, and must be present if the date is a range. Use the expanded property (date:<column_name>:end) to set this value.
	"date:Last reviewed:is_datetime" INTEGER, -- 1 if the date is a datetime, 0 if it is a date, NULL defaults to 0. Use the expanded property (date:<column_name>:is_datetime) to set this value.
	"nr wa" TEXT,
	"Type" TEXT, -- one of ["Guide", "Document", "Plan"]
	"File & media" TEXT, -- JSON array of zero or more file IDs, Notion Folder URLs, or <folder> tags copied from fetch output. Folders are stored as native Folder references.
	"Name" TEXT
)
</sqlite-table>
</data-source>
</data-sources>
Here are the Database's Views:
You can use the "fetch" tool on the URL of any View to see its full configuration.
<views>
<view url="view://4307a9dc-c2cb-81da-b740-000c6565bee2">
{"dataSourceUrl":"collection://4307a9dc-c2cb-8131-ab0e-000bd592ac5b","displayProperties":["Name","File & media","Last reviewed","Type","nr wa"],"name":"Default view","type":"table"}
</view>
</views>
</database>
