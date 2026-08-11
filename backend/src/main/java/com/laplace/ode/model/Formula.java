package com.laplace.ode.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "formula_library")
public class Formula {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false, length = 500)
    @JsonProperty("timeDomainLatex")
    private String timeDomainLatex;

    @Column(nullable = false, length = 500)
    @JsonProperty("sDomainLatex")
    private String sDomainLatex;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String exampleLatex;

    private Boolean isFavorite = false;

    public Formula() {}

    public Formula(Long id, String name, String category, String timeDomainLatex, String sDomainLatex,
                   String description, String exampleLatex, Boolean isFavorite) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.timeDomainLatex = timeDomainLatex;
        this.sDomainLatex = sDomainLatex;
        this.description = description;
        this.exampleLatex = exampleLatex;
        this.isFavorite = isFavorite != null ? isFavorite : false;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTimeDomainLatex() { return timeDomainLatex; }
    public void setTimeDomainLatex(String timeDomainLatex) { this.timeDomainLatex = timeDomainLatex; }

    public String getSDomainLatex() { return sDomainLatex; }
    public void setSDomainLatex(String sDomainLatex) { this.sDomainLatex = sDomainLatex; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getExampleLatex() { return exampleLatex; }
    public void setExampleLatex(String exampleLatex) { this.exampleLatex = exampleLatex; }

    public Boolean getIsFavorite() { return isFavorite; }
    public void setIsFavorite(Boolean isFavorite) { this.isFavorite = isFavorite; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long id;
        private String name;
        private String category;
        private String timeDomainLatex;
        private String sDomainLatex;
        private String description;
        private String exampleLatex;
        private Boolean isFavorite = false;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder name(String name) { this.name = name; return this; }
        public Builder category(String category) { this.category = category; return this; }
        public Builder timeDomainLatex(String timeDomainLatex) { this.timeDomainLatex = timeDomainLatex; return this; }
        public Builder sDomainLatex(String sDomainLatex) { this.sDomainLatex = sDomainLatex; return this; }
        public Builder description(String description) { this.description = description; return this; }
        public Builder exampleLatex(String exampleLatex) { this.exampleLatex = exampleLatex; return this; }
        public Builder isFavorite(Boolean isFavorite) { this.isFavorite = isFavorite; return this; }

        public Formula build() {
            return new Formula(id, name, category, timeDomainLatex, sDomainLatex, description, exampleLatex, isFavorite);
        }
    }
}
