class CrochetPattern < ApplicationRecord
  belongs_to :user
  validates :pattern, presence: true
  validates :description, presence: true
end
