import { LitElement, html, css, nothing } from 'https://unpkg.com/lit@3.3.2/index.js'
import { customElement, property, state } from 'https://unpkg.com/lit@3.3.2/decorators.js'
import { unsafeHTML } from 'https://unpkg.com/lit@3.3.2/directives/unsafe-html.js'
import DOMPurify from 'https://unpkg.com/dompurify@3.4.13/dist/purify.es.mjs'
import { register, unregister, ProviderCallback } from 'https://unpkg.com/hashed-es6@1.0.3'
import { Blog } from '../drop-in-blog/Blog.js'
import { Post } from '../drop-in-blog/Post.js'
import { PostSummary } from '../drop-in-blog/PostSummary.js'
import { unlazyImages } from '../drop-in-blog/unlazyImages.js'

@customElement('blog-element')
export class BlogElement extends LitElement {
    static override styles = css`
        section.blog-loading,
        section.no-posts,
        section.blog-error {
            padding: 16px 0;
        }

        section.blog-error .blog-error-actions {
            display: flex;
            gap: 12px;
            margin-top: 12px;
        }

        section.blog-error button {
            background: none;
            border: 1px solid var(--wa-color-surface-border);
            border-radius: var(--wa-border-radius-m);
            color: var(--wa-color-text-link);
            cursor: pointer;
            padding: 6px 12px;
            font: inherit;
        }

        section.blog-error button:hover {
            color: var(--site-link-hover-color, var(--wa-color-text-link));
            border-color: var(--site-link-hover-color, var(--wa-color-text-link));
        }

        section.blog-posts > div {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
            gap: 16px;
        }

        section.blog-posts wa-card {
            --spacing: 16px;
            color: var(--wa-color-text-normal);
            cursor: pointer;
            height: 100%;
            transition: box-shadow 0.15s ease, border-color 0.15s ease;
        }

        section.blog-posts wa-card:hover {
            box-shadow: var(--wa-shadow-m);
        }

        section.blog-posts wa-card img {
            width: 100%;
            aspect-ratio: 16 / 9;
            object-fit: cover;
            display: block;
        }

        section.blog-posts wa-card time {
            display: block;
            font-style: italic;
            font-size: var(--wa-font-size-s);
            color: var(--wa-color-text-quiet);
            margin-bottom: 8px;
        }

        section.blog-posts wa-card p {
            margin: 0;
            color: var(--wa-color-text-quiet);
            display: -webkit-box;
            -webkit-line-clamp: 4;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }

        section.blog-posts wa-card h2 {
            font-size: var(--wa-font-size-l);
            line-height: var(--wa-line-height-condensed);
            margin: 0 0 6px;
        }

        section.blog-posts wa-card h2 button {
            max-width: 100%;
            padding: 0;
            border: 0;
            background: none;
            color: inherit;
            font: inherit;
            text-align: left;
            cursor: pointer;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }

        section.blog-posts wa-card h2 button:focus-visible,
        section.blog-post .back-button:focus-visible,
        section.blog-post .share-button:focus-visible,
        section.blog-post a:focus-visible,
        section.blog-error button:focus-visible,
        .blog-pagination button:focus-visible {
            outline: 2px solid var(--site-focus-color, var(--wa-color-text-link));
            outline-offset: 2px;
            border-radius: var(--wa-border-radius-s);
        }

        section.blog-post {
            max-width: 72ch;
            margin: 0 auto;
        }

        section.blog-post .back-button {
            flex-shrink: 0;
            cursor: pointer;
            padding: 4px 8px;
            border: 1px solid var(--wa-color-surface-border);
            border-radius: var(--wa-border-radius-m);
            background: none;
            color: var(--wa-color-text-normal);
            font: inherit;
            font-size: var(--wa-font-size-m);
            line-height: 1;
        }

        section.blog-post .back-button:hover {
            border-color: var(--site-link-hover-color, var(--wa-color-text-link));
            color: var(--site-link-hover-color, var(--wa-color-text-link));
        }

        .sr-only {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        }

        section.blog-post .blog-post-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin: 0 0 12px;
        }

        section.blog-post .blog-post-header h2 {
            font-size: var(--wa-font-size-2xl);
            line-height: var(--wa-line-height-condensed);
            margin: 0;
        }

        section.blog-post img {
            border: 1px solid var(--wa-color-surface-border);
            border-radius: var(--wa-border-radius-m);
            box-shadow: var(--wa-shadow-s);
            object-fit: cover;
            width: 100%;
            max-height: 360px;
            margin-bottom: 12px;
        }

        section.blog-post a {
            color: var(--wa-color-text-link);
        }

        section.blog-post a:hover,
        section.blog-post a:active,
        section.blog-post a:focus-visible {
            color: var(--site-link-hover-color, var(--wa-color-text-link));
        }

        section.blog-post a.badge {
            text-decoration: none !important;
            display: inline-block;
        }

        section.blog-post .blog-post-meta {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 16px;
        }

        section.blog-post time {
            font-style: italic;
            font-size: var(--wa-font-size-s);
            color: var(--wa-color-text-quiet);
        }

        section.blog-post .share-button {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            min-width: 24px;
            min-height: 28px;
            padding: 4px 10px;
            border: 1px solid var(--wa-color-surface-border);
            border-radius: var(--wa-border-radius-m);
            background: none;
            color: var(--wa-color-text-link);
            font: inherit;
            font-size: var(--wa-font-size-s);
            cursor: pointer;
        }

        section.blog-post .share-button:hover {
            color: var(--site-link-hover-color, var(--wa-color-text-link));
            border-color: var(--site-link-hover-color, var(--wa-color-text-link));
        }

        section.blog-post .share-manual {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
            margin-bottom: 16px;
            font-size: var(--wa-font-size-s);
        }

        section.blog-post .share-manual input {
            flex: 1 1 240px;
            min-height: 28px;
            padding: 4px 8px;
            border: 1px solid var(--wa-color-surface-border);
            border-radius: var(--wa-border-radius-s);
            background: var(--wa-color-surface-default);
            color: var(--wa-color-text-normal);
            font: inherit;
        }

        .share-feedback {
            font-size: var(--wa-font-size-s);
            color: var(--wa-color-text-quiet);
            min-height: 1.25em;
            margin-top: 8px;
        }

        .share-feedback:empty {
            min-height: 0;
            margin-top: 0;
        }

        .blog-pagination {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 16px;
            padding: 20px 10px 4px;
        }

        .blog-pagination button {
            background: none;
            border: 1px solid var(--wa-color-surface-border);
            border-radius: var(--wa-border-radius-m);
            color: var(--wa-color-text-link);
            cursor: pointer;
            padding: 6px 12px;
            font-size: 1em;
        }

        .blog-pagination button:hover:not(:disabled) {
            color: var(--site-link-hover-color, var(--wa-color-text-link));
            border-color: var(--site-link-hover-color, var(--wa-color-text-link));
        }

        .blog-pagination button:disabled {
            opacity: 0.35;
            cursor: default;
        }

        .blog-pagination span {
            user-select: none;
        }

        @media (max-width: 480px) {
            section.blog-posts wa-card {
                --spacing: 12px;
            }

            section.blog-post .blog-post-header h2 {
                font-size: var(--wa-font-size-xl);
            }
        }
    `;

    private updateHash: ProviderCallback | null = null;
    private readonly boundHashUpdated = this.hashUpdated.bind(this);
    private blogApi: Blog | null = null;
    private loadGeneration: number = 0;
    private readonly hashSyncedKeys = new Set<'currentPage' | 'currentPost'>();
    private lastFailedSlug: string | null = null;
    private shareInFlight: boolean = false;

    @state()
    private loading: boolean = false;

    @state()
    private error: string | null = null;

    @state()
    private posts: PostSummary[] = [];

    @state()
    private post: Post | null = null;

    @state()
    private totalPages: number = 0;

    @state()
    private shareFeedback: string = '';

    @state()
    private manualShareUrl: string | null = null;

    @property({ attribute: 'current-page', type: Number, reflect: true })
    currentPage: number | null = null;

    @property({ attribute: 'current-post', type: Number, reflect: true })
    currentPost: number | null = null;

    @property({ attribute: 'current-slug' })
    currentSlug: string | null = null;

    @property({ attribute: 'blog-id' })
    blogId: string | null = null;

    @property({ attribute: 'oauth-key' })
    oauthKey: string | null = null;

    private get currentPageId(): string {
        return this.id + "Page";
    }

    private get currentPostId(): string {
        return this.id + "Post";
    }

    override connectedCallback(): void {
        super.connectedCallback();
        this.updateHash = register({
            [this.currentPageId]: this.currentPage?.toString() ?? "",
            [this.currentPostId]: this.currentPost?.toString() ?? ""
        }, this.boundHashUpdated);
    }

    override disconnectedCallback(): void {
        super.disconnectedCallback();
        // Detach the hashed-es6 provider so a removed element no longer reacts to
        // hash changes (which would otherwise call _load() and dispatch events
        // after the element left the DOM). This also lets connectedCallback
        // re-register cleanly if the element is reconnected.
        if (this.updateHash) {
            this.updateHash = null;
            try {
                unregister(this.boundHashUpdated);
            } catch { /* already detached (e.g. store reset) */ }
        }
    }

    override updated(changedProperties: Map<string, unknown>): void {
        const syncedKeys = new Set(this.hashSyncedKeys);
        this.hashSyncedKeys.clear();

        let shouldLoad = false;

        if (changedProperties.has('blogId') || changedProperties.has('oauthKey')) {
            if (!this.blogApi && this.blogId && this.oauthKey) {
                this.blogApi = new Blog(this.blogId, this.oauthKey);
            }
            if (this.updateHash) {
                shouldLoad = true;
            }
        }
        if (changedProperties.has('currentPage') && this.updateHash) {
            if (!syncedKeys.has('currentPage')) {
                this.updateHash({ [this.currentPageId]: this.currentPage?.toString() ?? "" });
            }
            shouldLoad = true;
        }
        if (changedProperties.has('currentPost') && this.updateHash) {
            if (!syncedKeys.has('currentPost')) {
                this.updateHash({ [this.currentPostId]: this.currentPost?.toString() ?? "" });
            }
            if (this.currentPost == null || this.post?.id !== this.currentPost) {
                shouldLoad = true;
            }
        }
        if (changedProperties.has('currentSlug') && this.currentSlug) {
            const slug = this.currentSlug;
            this.currentSlug = null;
            this._resolveSlug(slug);
            return;
        }
        if (shouldLoad) {
            this._load();
        }
    }

    private getShareUrl(post: Post): string {
        if (post.slug) {
            return `https://shmuelie.englard.net/blog/${encodeURIComponent(post.slug)}/`;
        }
        return window.location.href;
    }

    private async announceShareFeedback(message: string, postId: number | undefined): Promise<void> {
        if (!this.isConnected || this.post?.id !== postId) {
            return;
        }
        if (this.shareFeedback === message) {
            this.shareFeedback = '';
            await this.updateComplete;
            if (!this.isConnected || this.post?.id !== postId) {
                return;
            }
        }
        this.shareFeedback = message;
    }

    private async sharePost(): Promise<void> {
        const post = this.post;
        if (!post || this.shareInFlight) {
            return;
        }
        const postId = post.id;
        const url = this.getShareUrl(post);
        this.shareInFlight = true;
        this.manualShareUrl = null;
        try {
            if (typeof navigator.share === 'function') {
                try {
                    await navigator.share({ title: post.title ?? document.title, url });
                    await this.announceShareFeedback('Share completed.', postId);
                    return;
                } catch (err) {
                    if (err instanceof DOMException && err.name === 'AbortError') {
                        return;
                    }
                    // Fall through to clipboard copy if Web Share fails for another reason.
                }
            }
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                try {
                    await navigator.clipboard.writeText(url);
                    await this.announceShareFeedback('Link copied.', postId);
                    return;
                } catch {
                    // Fall through to manual copy input.
                }
            }
            if (this.isConnected && this.post?.id === postId) {
                this.manualShareUrl = url;
                await this.announceShareFeedback('Unable to copy automatically. Copy the link from the field below.', postId);
            }
        } finally {
            this.shareInFlight = false;
        }
    }

    private async _resolveSlug(slug: string): Promise<void> {
        if (!this.blogApi) {
            return;
        }
        const generation = ++this.loadGeneration;
        this.loading = true;
        this.error = null;
        this.lastFailedSlug = null;
        this.shareFeedback = '';
        this.manualShareUrl = null;
        this.post = null;
        try {
            const post = await this.blogApi.getPostBySlug(slug);
            if (generation !== this.loadGeneration) {
                return;
            }
            if (post) {
                this.post = post;
                this.currentPost = post.id ?? null;
            } else {
                this.lastFailedSlug = slug;
                this.error = 'Unable to find the requested blog post.';
            }
        } catch {
            if (generation !== this.loadGeneration) {
                return;
            }
            this.lastFailedSlug = slug;
            this.error = 'Unable to load the requested blog post.';
        } finally {
            if (generation === this.loadGeneration) {
                this.loading = false;
                this.dispatchEvent(new Event('change'));
            }
        }
    }

    private hashUpdated(state: Record<string, any>): void {
        // History callbacks only include the keys that changed. Updating the
        // reactive properties lets Lit coalesce all route changes into a single
        // updated() -> _load() pass without double-fetching.
        if (this.currentPageId in state) {
            const page = state[this.currentPageId];
            const nextPage = page == null || page === "" ? null : Number(page);
            if (nextPage !== this.currentPage) {
                this.hashSyncedKeys.add('currentPage');
                this.currentPage = nextPage;
            }
        }
        if (this.currentPostId in state) {
            const post = state[this.currentPostId];
            const nextPost = post == null || post === "" ? null : Number(post);
            if (nextPost !== this.currentPost) {
                this.hashSyncedKeys.add('currentPost');
                this.currentPost = nextPost;
            }
        }
    }

    private retryLoad(): void {
        if (this.lastFailedSlug) {
            this._resolveSlug(this.lastFailedSlug);
        } else {
            this._load();
        }
    }

    private returnToPostList(): void {
        this.lastFailedSlug = null;
        this.error = null;
        if (this.currentPost !== null) {
            this.currentPost = null;
        } else {
            this._load();
        }
    }

    private async _load(): Promise<void> {
        if (!this.blogApi) {
            return;
        }
        const generation = ++this.loadGeneration;
        this.loading = true;
        this.error = null;
        this.lastFailedSlug = null;
        this.shareFeedback = '';
        this.manualShareUrl = null;
        this.posts = [];
        if (this.currentPost == null || this.post?.id !== this.currentPost) {
            this.post = null;
        }

        try {
            if (this.currentPost) {
                const post = await this.blogApi.getPost(this.currentPost);
                if (generation !== this.loadGeneration) {
                    return;
                }
                if (post) {
                    this.post = post;
                    return;
                }
            }

            // Keep existing hash links zero-based; the API numbers pages from 1.
            const response = await this.blogApi.getPosts({ page: (this.currentPage ?? 0) + 1 });
            if (generation !== this.loadGeneration) {
                return;
            }
            this.currentPost = null;
            this.post = null;
            if (response) {
                this.totalPages = response.pagination?.last_page ?? 0;
                this.posts = (response.posts ?? []).filter((p): p is PostSummary => p != null);
            }
        } catch {
            if (generation !== this.loadGeneration) {
                return;
            }
            this.post = null;
            this.error = this.currentPost
                ? 'Unable to load the requested blog post.'
                : 'Unable to load blog posts.';
        } finally {
            if (generation === this.loadGeneration) {
                this.loading = false;
                this.dispatchEvent(new Event('change'));
            }
        }
    }

    override render() {
        let content;
        if (this.loading) {
            content = html`<section class="blog-loading" role="status" aria-label="Loading blog posts"><div><wa-spinner aria-hidden="true"></wa-spinner><span class="sr-only">Loading blog posts…</span></div></section>`;
        } else if (this.error) {
            content = html`
            <section class="blog-error" role="alert">
                <h2>Unable to load blog</h2>
                <p>${this.error}</p>
                <div class="blog-error-actions">
                    <button type="button" class="retry-button" @click=${() => this.retryLoad()}>Retry</button>
                    ${this.currentPost !== null || this.lastFailedSlug !== null
                        ? html`<button type="button" class="back-button" @click=${() => this.returnToPostList()}>Back to posts</button>`
                        : nothing}
                </div>
            </section>`;
        } else if (this.post) {
            content = this.renderPost();
        } else if (this.posts.length === 0) {
            content = html`<section class="no-posts"><h2>No Posts</h2></section>`;
        } else {
            content = this.renderPostList();
        }
        return html`
            ${content}
            <div class="share-feedback" role="status" aria-live="polite" aria-atomic="true">${this.shareFeedback}</div>
        `;
    }

    private formatDate(value: string | undefined): string {
        if (!value) {
            return '';
        }
        const date = new Date(value);
        return Number.isNaN(date.getTime())
            ? value
            : date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    }

    private renderPost() {
        const post = this.post!;
        return html`
        <section class="blog-post">
            <div class="blog-post-header">
                <button type="button" class="back-button" aria-label="Back to posts" @click=${() => this.currentPost = null}><span aria-hidden="true">←</span></button>
                <h2>${post.title}</h2>
            </div>
            ${post.featuredImage ? html`<img src="${post.featuredImage}" alt="${post.title ?? ''}" />` : nothing}
            <div class="blog-post-meta">
                <time datetime="${post.publishedAt ?? ''}">${this.formatDate(post.publishedAt)}</time>
                <button type="button" class="share-button" @click=${() => this.sharePost()}>Share / Copy Link</button>
            </div>
            ${this.manualShareUrl ? html`
            <div class="share-manual">
                <label for="share-url-input">Post URL</label>
                <input id="share-url-input" type="url" readonly .value=${this.manualShareUrl} @focus=${(e: FocusEvent) => (e.target as HTMLInputElement).select()} />
            </div>` : nothing}
            <article>${unsafeHTML(DOMPurify.sanitize(unlazyImages(post.content ?? '')))}</article>
        </section>`;
    }

    private renderPostList() {
        return html`
        <section class="blog-posts">
            <div>
                ${this.posts.map(post => html`
                <wa-card
                    itemscope
                    itemtype="https://schema.org/BlogPosting"
                    @click=${() => this.currentPost = Number(post.id?.toString() ?? '0')}>
                    ${post.featuredImage ? html`<img slot="media" itemprop="image" src="${post.featuredImage}" alt="${post.title ?? ''}" />` : nothing}
                    <div>
                        <h2 itemprop="headline"><button type="button">${post.title}</button></h2>
                        <time datetime="${post.publishedAt ?? ''}">${this.formatDate(post.publishedAt)}</time>
                        <p itemprop="abstract">${post.summary}</p>
                    </div>
                </wa-card>`)}
            </div>
            ${this.totalPages > 1 ? html`
            <nav class="blog-pagination" aria-label="Blog pagination">
                <button ?disabled=${(this.currentPage ?? 0) <= 0}
                    @click=${() => { if ((this.currentPage ?? 0) > 0) this.currentPage = (this.currentPage ?? 0) - 1; }}>
                    ← Previous
                </button>
                <span>Page ${(this.currentPage ?? 0) + 1} of ${this.totalPages}</span>
                <button ?disabled=${(this.currentPage ?? 0) + 1 >= this.totalPages}
                    @click=${() => { if ((this.currentPage ?? 0) + 1 < this.totalPages) this.currentPage = (this.currentPage ?? 0) + 1; }}>
                    Next →
                </button>
            </nav>` : nothing}
        </section>`;
    }
}
