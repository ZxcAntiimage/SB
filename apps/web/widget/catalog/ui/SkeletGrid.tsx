export default function SkeletGrid(){
    return(
        <div className="grid grid-cols-3 gap-4 md:grid-cols-3 lg:grid-cols-4 sm:grid-cols-2">
            {[20].map((_, index) => ( // т.е 20 элементов, которые будут отображаться в виде скелета карточек товаров
                <div key={index} 
                     className="max-w-75 max-h-75 w-full h-full bg-gray-200 rounded-lg animate-pulse"
                >
                </div>
            ))}
        </div>
    )
}