package com.movies.service.tool;

import com.movies.service.entity.Actor;
import com.movies.service.entity.Director;
import com.movies.service.entity.Movie;
import com.movies.service.repository.ActorRepository;
import com.movies.service.repository.DirectorRepository;
import com.movies.service.repository.MovieRepository;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class MovieCatalogTool {

    private final ActorRepository actorRepository;
    private final DirectorRepository directorRepository;
    private final MovieRepository movieRepository;

    public MovieCatalogTool(ActorRepository actorRepository,
                            DirectorRepository directorRepository,
                            MovieRepository movieRepository) {
        this.actorRepository = actorRepository;
        this.directorRepository = directorRepository;
        this.movieRepository = movieRepository;
    }

    @Transactional(readOnly = false)
    @Tool(description = "Insert a new actor record into actors table.")
    public String createActor(
            @ToolParam(description = "Actor name, for example: Leonardo DiCaprio")
            String actorName
    ) {
        String safeName = requireText(actorName, "actorName");
        Actor actor = new Actor();
        actor.setName(safeName);
        Actor saved = actorRepository.save(actor);
        return "Created actor id=%d name=%s".formatted(saved.getId(), saved.getName());
    }

    @Transactional(readOnly = false)
    @Tool(description = "Insert a new director record into directors table.")
    public String createDirector(
            @ToolParam(description = "Director name, for example: Christopher Nolan")
            String directorName
    ) {
        String safeName = requireText(directorName, "directorName");
        Director director = new Director();
        director.setName(safeName);
        Director saved = directorRepository.save(director);
        return "Created director id=%d name=%s".formatted(saved.getId(), saved.getName());
    }

    @Transactional(readOnly = false)
    @Tool(description = "Insert a new movie record and related movie_actor records.")
    public String createMovie(
            @ToolParam(description = "Movie title")
            String title,
            @ToolParam(description = "Release year, for example: 2010")
            Integer releaseYear,
            @ToolParam(description = "Movie cover image as Base64 string. Can be blank.")
            String movieCover,
            @ToolParam(description = "Director id in directors table")
            Long directorId,
            @ToolParam(description = "Comma-separated actor ids, for example: 1,2,3. Can be blank.")
            String actorIdsCsv
    ) {
        String safeTitle = requireText(title, "title");
        if (directorId == null) {
            throw new IllegalArgumentException("directorId is required");
        }

        Director director = directorRepository.findById(directorId)
                .orElseThrow(() -> new IllegalArgumentException("Director not found with id: " + directorId));

        Set<Long> actorIds = parseActorIds(actorIdsCsv);
        Set<Actor> actors = new LinkedHashSet<>();
        for (Long actorId : actorIds) {
            Actor actor = actorRepository.findById(actorId)
                    .orElseThrow(() -> new IllegalArgumentException("Actor not found with id: " + actorId));
            actors.add(actor);
        }

        Movie movie = new Movie();
        movie.setTitle(safeTitle);
        movie.setReleaseYear(releaseYear);
        movie.setMovieCover(movieCover);
        movie.setDirector(director);
        movie.setActors(actors);

        Movie saved = movieRepository.save(movie);
        return "Created movie id=%d title=%s director=%s actorCount=%d"
                .formatted(saved.getId(), saved.getTitle(), saved.getDirector().getName(), saved.getActors().size());
    }

    @Tool(description = "Find movies by actor id.")
    public List<String> findMoviesByActorId(
            @ToolParam(description = "Actor id in actors table")
            Long actorId
    ) {
        if (actorId == null) {
            throw new IllegalArgumentException("actorId is required");
        }
        return movieRepository.findByActors_Id(actorId).stream()
                .map(this::formatMovie)
                .toList();
    }

    @Tool(description = "Find movies by actor name (contains, case-insensitive).")
    public List<String> findMoviesByActorName(
            @ToolParam(description = "Actor name search text")
            String actorName
    ) {
        String safeActorName = requireText(actorName, "actorName");
        return movieRepository.findByActors_NameContainingIgnoreCase(safeActorName).stream()
                .map(this::formatMovie)
                .toList();
    }

    @Tool(description = "Find movies by director id.")
    public List<String> findMoviesByDirectorId(
            @ToolParam(description = "Director id in directors table")
            Long directorId
    ) {
        if (directorId == null) {
            throw new IllegalArgumentException("directorId is required");
        }
        return movieRepository.findByDirector_Id(directorId).stream()
                .map(this::formatMovie)
                .toList();
    }

    @Tool(description = "Find movies by director name (contains, case-insensitive).")
    public List<String> findMoviesByDirectorName(
            @ToolParam(description = "Director name search text")
            String directorName
    ) {
        String safeDirectorName = requireText(directorName, "directorName");
        return movieRepository.findByDirector_NameContainingIgnoreCase(safeDirectorName).stream()
                .map(this::formatMovie)
                .toList();
    }

    @Tool(description = "List all actors.")
    public List<String> listActors() {
        return actorRepository.findAll().stream()
                .map(a -> "id=%d name=%s".formatted(a.getId(), a.getName()))
                .toList();
    }

    @Tool(description = "List all directors.")
    public List<String> listDirectors() {
        return directorRepository.findAll().stream()
                .map(d -> "id=%d name=%s".formatted(d.getId(), d.getName()))
                .toList();
    }

    @Tool(description = "List all movies with cast and director.")
    public List<String> listMovies() {
        return movieRepository.findAll().stream()
                .sorted(Comparator.comparing(Movie::getTitle, String.CASE_INSENSITIVE_ORDER))
                .map(this::formatMovie)
                .toList();
    }

    @Tool(description = """
            List movies released in a given calendar year, sorted alphabetically by title (stable ranking).
            Prefer this tool for questions such as "movies released in 2020", "films from 2019", or filtering by year.
            Returns a markdown table (#, Title, Director, Cast); pass the answer to the user with minimal rewriting.""")
    public String findMoviesByReleaseYear(
            @ToolParam(description = "Four-digit release year, e.g. 2020")
            Integer releaseYear
    ) {
        if (releaseYear == null) {
            throw new IllegalArgumentException("releaseYear is required");
        }
        List<Movie> movies = new ArrayList<>(movieRepository.findByReleaseYearOrderByTitleAsc(releaseYear));
        return formatMoviesMarkdownTable(releaseYear, movies);
    }

    private String formatMoviesMarkdownTable(int year, List<Movie> movies) {
        StringBuilder sb = new StringBuilder();
        sb.append("Here are all the movies released in **").append(year).append("** from the database:\n\n");
        sb.append("### 🎬 ").append(year).append(" Movies\n\n");
        if (movies.isEmpty()) {
            sb.append("_No movies found for this year._");
            return sb.toString();
        }
        sb.append("| # | Title | Director | Cast |\n");
        sb.append("|---|-------|----------|------|\n");
        for (int i = 0; i < movies.size(); i++) {
            Movie m = movies.get(i);
            String title = escapePipe(m.getTitle());
            String director = escapePipe(m.getDirector().getName());
            String cast = escapePipe(m.getActors().stream()
                    .map(Actor::getName)
                    .sorted(String.CASE_INSENSITIVE_ORDER)
                    .collect(Collectors.joining(", ")));
            sb.append("| ").append(i + 1).append(" | **").append(title).append("** | ")
                    .append(director).append(" | ").append(cast).append(" |\n");
        }
        return sb.toString();
    }

    private static String escapePipe(String s) {
        if (s == null) {
            return "";
        }
        return s.replace("|", "\\|");
    }

    private Set<Long> parseActorIds(String actorIdsCsv) {
        if (actorIdsCsv == null || actorIdsCsv.isBlank()) {
            return Set.of();
        }
        return Arrays.stream(actorIdsCsv.split(","))
                .map(String::trim)
                .filter(token -> !token.isBlank())
                .map(Long::parseLong)
                .collect(Collectors.toCollection(LinkedHashSet::new));
    }

    private String requireText(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(fieldName + " is required");
        }
        return value.trim();
    }

    private String formatMovie(Movie movie) {
        String actorNames = movie.getActors().stream()
                .map(Actor::getName)
                .sorted()
                .collect(Collectors.joining(", "));
        boolean hasCover = movie.getMovieCover() != null && !movie.getMovieCover().isBlank();
        return "id=%d title=%s year=%s director=%s hasCover=%s actors=[%s]".formatted(
                movie.getId(),
                movie.getTitle(),
                movie.getReleaseYear(),
                movie.getDirector().getName(),
                hasCover,
                actorNames
        );
    }
}
