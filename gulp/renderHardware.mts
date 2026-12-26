export interface HardwareEntry {
    name: string;
    url?: string;
}

export interface SingleHardwareItem {
    type: string;
    name: string;
    url?: string;
}

export interface MultiHardwareItem {
    type: string;
    entries: HardwareEntry[];
}

export type HardwareItem = SingleHardwareItem | MultiHardwareItem;

export interface HardwareSystem {
    name: string;
    items: HardwareItem[];
}

export function getHardwareEntries(item: HardwareItem): HardwareEntry[] {
    if ('entries' in item) {
        return item.entries;
    }
    return [{ name: item.name, url: item.url }];
}

export function renderHardwareEntry(document: Document, entry: HardwareEntry): Node {
    if (entry.url) {
        const link = document.createElement('a');
        link.href = entry.url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = entry.name;
        return link;
    }
    return document.createTextNode(entry.name);
}

function createHardwareHeadingId(document: Document, name: string): string {
    const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'system';
    const base = `hardware-${slug}`;
    let id = base;
    let suffix = 2;
    while (document.getElementById(id)) {
        id = `${base}-${suffix++}`;
    }
    return id;
}

export function renderHardwareSection(document: Document, sectionSelector: string, data: HardwareSystem[]): void {
    const section = document.querySelector(sectionSelector)!;
    const container = section.querySelector('div')!;
    const template = container.querySelector('template');

    for (const system of data) {
        const card = document.createElement('wa-card');
        card.setAttribute('itemscope', '');
        card.setAttribute('itemtype', 'https://schema.org/Product');
        const headingId = createHardwareHeadingId(document, system.name);
        const heading = document.createElement('h3');
        heading.id = headingId;
        heading.setAttribute('itemprop', 'name');
        heading.textContent = system.name;
        card.appendChild(heading);

        const table = document.createElement('table');
        table.setAttribute('aria-labelledby', headingId);
        const thead = document.createElement('thead');
        thead.innerHTML = '<tr><th scope="col">Type</th><th scope="col">Item</th></tr>';
        table.appendChild(thead);

        const tbody = document.createElement('tbody');
        for (const item of system.items) {
            const row = document.createElement('tr');
            row.setAttribute('itemprop', 'additionalProperty');
            row.setAttribute('itemscope', '');
            row.setAttribute('itemtype', 'https://schema.org/PropertyValue');
            const typeCell = document.createElement('th');
            typeCell.setAttribute('scope', 'row');
            typeCell.setAttribute('itemprop', 'name');
            typeCell.textContent = item.type;
            row.appendChild(typeCell);

            const nameCell = document.createElement('td');
            nameCell.setAttribute('itemprop', 'value');
            const entries = getHardwareEntries(item);
            if (entries.length === 1) {
                nameCell.appendChild(renderHardwareEntry(document, entries[0]));
            } else if (entries.length > 1) {
                const list = document.createElement('ul');
                for (const entry of entries) {
                    const listItem = document.createElement('li');
                    listItem.appendChild(renderHardwareEntry(document, entry));
                    list.appendChild(listItem);
                }
                nameCell.appendChild(list);
            }
            row.appendChild(nameCell);
            tbody.appendChild(row);
        }
        table.appendChild(tbody);
        card.appendChild(table);
        container.appendChild(card);
    }

    if (template) {
        container.removeChild(template);
    }
}
