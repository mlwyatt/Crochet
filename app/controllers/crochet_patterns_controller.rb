class CrochetPatternsController < ApplicationController
  before_action :set_user

  def index
    @crochets = @user.crochet_patterns
  end

  def new
    @crochet = @user.crochet_patterns.new
  end

  def create
    if @user.crochet_patterns.create(crochet_params)
      redirect_to user_crochet_patterns_path(@user)
    else
      render 'new'
    end
  end

  def edit
    find_crochet
  end

  def update
    find_crochet
    if @crochet.update(crochet_params)
      redirect_to user_crochet_patterns_path(@user)
    else
      render 'edit'
    end
  end

  private

    def crochet_params
      params.require(:crochet_pattern).permit(
        :id,:description,:pattern
      )
    end

    def set_user
      @user = User.find(params[:user_id])
    end

    def find_crochet
      @crochet = @user.crochet_patterns.find_by(id: params[:id])
    end
end
