---
title: "Notepad"
source: "https://app.notion.com/p/7547a9dcc2cb832c8994811337a04dd4"
last_edited: "unknown"
---

# Notepad

<database url="https://app.notion.com/p/7547a9dcc2cb832c8994811337a04dd4" inline="false" icon="/icons/clipping_blue.svg">
The title of this Database is: Notepad
<ancestor-path></ancestor-path>
Here are the Database's Data Sources:
You can use the "fetch" tool on the URL of any Data Source to see its full schema configuration.
<data-sources>
<data-source url="collection://4307a9dc-c2cb-81c3-a34b-000b727f6bd3" database-url="https://app.notion.com/p/7547a9dcc2cb832c8994811337a04dd4">
The title of this Data Source is: Notepad

Here is the database's configurable state:
Properties with `readOnly: true` are synced or system-managed. Do not try to update their values with page update tools.
<data-source-state>
{"icon":"/icons/clipping_blue.svg","name":"Notepad","schema":{"Nama":{"name":"Nama","type":"title"},"Waktu terakhir diedit":{"name":"Waktu terakhir diedit","type":"last_edited_time"}},"url":"collection://4307a9dc-c2cb-81c3-a34b-000b727f6bd3"}
</data-source-state>

Here is the SQLite table definition for this data source.
<sqlite-table>
CREATE TABLE IF NOT EXISTS "collection://4307a9dc-c2cb-81c3-a34b-000b727f6bd3" (
	url TEXT UNIQUE,
	createdTime TEXT, -- ISO-8601 datetime string, automatically set. This is the canonical time for when the page was created.
	"Waktu terakhir diedit" TEXT NOT NULL, -- ISO-8601 datetime string, automatically set. This is the canonical time for when the page was last edited.
	"Nama" TEXT
)
</sqlite-table>
</data-source>
</data-sources>
Here are the Database's Views:
You can use the "fetch" tool on the URL of any View to see its full configuration.
<views>
<view url="view://4307a9dc-c2cb-81b4-a421-000c44c12ea3">
{"dataSourceUrl":"collection://4307a9dc-c2cb-81c3-a34b-000b727f6bd3","displayProperties":["Nama"],"name":"Semua catatan","sorts":[{"direction":"descending","property":"Waktu terakhir diedit"}],"type":"list"}
</view>
</views>
</database>
