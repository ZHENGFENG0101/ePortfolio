# Zheng Feng's SUSS ePortfolio

This Jekyll site documents my learning as an Information and Communication Technology (ICT) student at the Singapore University of Social Sciences (SUSS). It brings together coursework, internships, personal projects, and reflections in year order.

## Run locally

Install Ruby and Bundler. On Windows, use RubyInstaller with Devkit, complete the `ridk install` setup, and open a fresh terminal. If `ruby -v` works but `bundle -v` fails, run `gem install bundler`. [Jekyll on Windows](https://jekyllrb.com/docs/installation/windows/)

From the `zhengfeng.github.io` directory, where the `Gemfile` lives, run:

```powershell
bundle install
bundle exec jekyll serve
```

Open [http://127.0.0.1:4000/](http://127.0.0.1:4000/) and select **My Projects** after the introduction appears. Press **Ctrl+C** in the terminal to stop the server. Restart the server after changing `_config.yml`.

## Update portfolio content

- Edit the introduction in [`_includes/introduction.html`](_includes/introduction.html).
- Add or update experiences in [`_data/portfolio_projects.yml`](_data/portfolio_projects.yml). Entries appear in file order and are grouped by `year`. Use `overview`, `challenge`, and `reflection` for the write-up.
- For a project photo, save the image under `assets/images/` and set `photo` to a site-relative path such as `/assets/images/team-photo.jpg`. Add a short description in `photo_alt`.
- Edit the project detail template in [`_includes/main.html`](_includes/main.html) and the site's shared styles in [`assets/css/style.css`](assets/css/style.css).

Quote YAML titles that begin with brackets, such as `"[NIE301] Working with City Sprouts"`.

## Build and deploy

Run `bundle exec jekyll build` to generate the static site in `_site/`. The [GitHub Pages workflow](.github/workflows/jekyll.yml) builds and deploys the site on pushes to `master`.
