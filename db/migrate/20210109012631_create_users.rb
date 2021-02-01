class CreateUsers < ActiveRecord::Migration[5.2]
  def change
    create_table :users do |t|
      t.string   :first_name
      t.string   :last_name
      t.string   :email
      t.string   :password_digest
      t.string   :remember_token
      t.string   :remember_digest
      t.string   :activation_digest
      t.boolean  :activated
      t.datetime :activated_at

      t.timestamps
    end
  end
end
