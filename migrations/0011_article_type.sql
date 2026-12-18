-- 記事の種類（通常記事・漫画記事・アンケート記事・デザイン記事）。手動で設定する。NULL = 未設定。
ALTER TABLE articles ADD COLUMN article_type TEXT;
CREATE INDEX IF NOT EXISTS idx_articles_article_type ON articles(article_type);

-- ギャラリー・詳細の集計で使う結合キーの索引（一覧の表示を速くする）。
CREATE INDEX IF NOT EXISTS manual_metrics_combo_idx ON manual_metrics(combination_id);
CREATE INDEX IF NOT EXISTS comb_product_idx ON combinations(product_id);
CREATE INDEX IF NOT EXISTS comb_article_idx ON combinations(article_id);
CREATE INDEX IF NOT EXISTS comb_creative_idx ON combinations(creative_id);
-- 取り込み候補の一覧（未処理／対象外で絞る）。
CREATE INDEX IF NOT EXISTS sb_candidates_status_idx ON sb_candidates(status);
