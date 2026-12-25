---
title: "Dokumen"
source: "https://app.notion.com/p/6ad7a9dcc2cb83999021813ecb5eb58e"
last_edited: "unknown"
---

# Dokumen

<database url="https://app.notion.com/p/6ad7a9dcc2cb83999021813ecb5eb58e" inline="false" icon="/icons/folder_blue.svg">
The title of this Database is: Dokumen
<ancestor-path></ancestor-path>
Here are the Database's Data Sources:
You can use the "fetch" tool on the URL of any Data Source to see its full schema configuration.
<data-sources>
<data-source url="collection://4307a9dc-c2cb-81b3-8730-000bdd37e5f2" database-url="https://app.notion.com/p/6ad7a9dcc2cb83999021813ecb5eb58e">
The title of this Data Source is: Dokumen

Here is the database's configurable state:
Properties with `readOnly: true` are synced or system-managed. Do not try to update their values with page update tools.
<data-source-state>
{"icon":"/icons/folder_blue.svg","name":"Dokumen","schema":{"Jenis":{"name":"Jenis","options":[{"name":"Dokumen"},{"name":"Aset"},{"name":"HTML"}],"type":"select"},"Nama":{"name":"Nama","type":"title"},"Sumber":{"name":"Sumber","options":[{"name":"ChatGPT"},{"name":"Claude"},{"name":"Claude Code"},{"name":"Cursor"},{"name":"Grokbot"},{"name":"Muse"}],"type":"select"},"Terakhir diperbarui":{"name":"Terakhir diperbarui","type":"last_edited_time"}},"schemaSummary":"Option colors are omitted; the \"get-data-source-property\" tool returns them.","url":"collection://4307a9dc-c2cb-81b3-8730-000bdd37e5f2"}
</data-source-state>

Here is the SQLite table definition for this data source.
<sqlite-table>
CREATE TABLE IF NOT EXISTS "collection://4307a9dc-c2cb-81b3-8730-000bdd37e5f2" (
	url TEXT UNIQUE,
	createdTime TEXT, -- ISO-8601 datetime string, automatically set. This is the canonical time for when the page was created.
	"Terakhir diperbarui" TEXT NOT NULL, -- ISO-8601 datetime string, automatically set. This is the canonical time for when the page was last edited.
	"Sumber" TEXT, -- one of ["ChatGPT", "Claude", "Claude Code", "Cursor", "Grokbot", "Muse"]
	"Jenis" TEXT, -- one of ["Dokumen", "Aset", "HTML"]
	"Nama" TEXT
)
</sqlite-table>
</data-source>
</data-sources>
Here are the Database's Views:
You can use the "fetch" tool on the URL of any View to see its full configuration.
<views>
<view url="view://4307a9dc-c2cb-8154-85ab-000c25ee30b1">
{"columnWidths":{"Nama":280},"dataSourceUrl":"collection://4307a9dc-c2cb-81b3-8730-000bdd37e5f2","displayProperties":["Nama","Jenis","Sumber","Terakhir diperbarui"],"name":"Semua artefak","sorts":[{"direction":"descending","property":"Terakhir diperbarui"}],"type":"table"}
</view>
</views>
</database>
