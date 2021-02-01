class CreateCrochetPatterns < ActiveRecord::Migration[5.2]
  def change
    create_table :crochet_patterns do |t|
      t.integer :user_id
      t.string :pattern
      t.string :description
      t.timestamps
    end
  end
end
